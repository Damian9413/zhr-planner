using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Dtos.WorkPlans;
using ZHRPlanner.Api.Mappings;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class WorkPlansController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly PlanAccess _access;
    private readonly WorkPlanStatusService _status;

    public WorkPlansController(AppDbContext context, PlanAccess access, WorkPlanStatusService status)
    {
        _context = context;
        _access = access;
        _status = status;
    }

    [HttpGet]
    public async Task<ActionResult<List<WorkPlanResponse>>> GetAll()
    {
        var workPlans = await _access.VisiblePlans(CurrentUser.From(User)).ToListAsync();

        return Ok(workPlans.Select(wp => wp.ToResponse()).ToList());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<WorkPlanResponse>> GetById(int id)
    {
        var denied = await See(id);
        if (denied is not null)
            return denied;

        var workPlan = await _context.WorkPlans.FindAsync(id);
        return Ok(workPlan!.ToResponse());
    }

    [HttpPost]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<WorkPlanResponse>> Create(CreateWorkPlanRequest request)
    {
        var user = CurrentUser.From(User);
        if (user.TroopId != request.TroopId)
            return new StatusCodeResult(StatusCodes.Status403Forbidden);

        var troopExists = await _context.Troops.AnyAsync(t => t.Id == request.TroopId);
        if (!troopExists)
        {
            ModelState.AddModelError(nameof(request.TroopId), "Troop does not exist.");
            return ValidationProblem();
        }

        var workPlan = new WorkPlan
        {
            Name = request.Name,
            TripType = request.TripType!.Value,
            StartDate = request.StartDate!.Value,
            EndDate = request.EndDate!.Value,
            Location = request.Location,
            DailySchedule = request.DailySchedule,
            Characteristics = request.Characteristics,
            TroopId = request.TroopId!.Value,
            Status = WorkPlanStatus.Draft
        };

        _context.WorkPlans.Add(workPlan);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = workPlan.Id }, workPlan.ToResponse());
    }

    [HttpPost("{id:int}/submit")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<WorkPlanResponse>> Submit(int id)
    {
        var denied = await Edit(id);
        if (denied is not null)
            return denied;

        return await Change(id, WorkPlanStatus.Submitted);
    }

    [HttpPost("{id:int}/request-changes")]
    [Authorize(Roles = AppRoles.KomendaHufca)]
    public async Task<ActionResult<WorkPlanResponse>> RequestChanges(int id)
    {
        var denied = await See(id);
        if (denied is not null)
            return denied;

        return await Change(id, WorkPlanStatus.ChangesRequest);
    }

    [HttpPost("{id:int}/approve")]
    [Authorize(Roles = AppRoles.KomendaHufca)]
    public async Task<ActionResult<WorkPlanResponse>> Approve(int id)
    {
        var denied = await See(id);
        if (denied is not null)
            return denied;

        return await Change(id, WorkPlanStatus.Approved);
    }

    private async Task<ActionResult<WorkPlanResponse>> Change(int id, WorkPlanStatus target)
    {
        var result = await _status.ChangeAsync(id, target);

        if (result.Status == WorkPlanStatusChangeStatus.PlanMissing)
            return NotFound();

        if (result.Status == WorkPlanStatusChangeStatus.NotAllowed)
            return Conflict();

        return Ok(result.Plan!.ToResponse());
    }

    private async Task<ActionResult?> See(int workPlanId)
    {
        var permission = await _access.ForPlanAsync(CurrentUser.From(User), workPlanId);
        return PlanAccessResults.WhenReading(permission);
    }

    private async Task<ActionResult?> Edit(int workPlanId)
    {
        var permission = await _access.ForPlanAsync(CurrentUser.From(User), workPlanId);
        return PlanAccessResults.WhenWriting(permission);
    }
}