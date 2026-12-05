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

    public WorkPlansController(AppDbContext context, PlanAccess access)
    {
        _context = context;
        _access = access;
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

    private async Task<ActionResult?> See(int workPlanId)
    {
        var permission = await _access.ForPlanAsync(CurrentUser.From(User), workPlanId);
        return PlanAccessResults.WhenReading(permission);
    }
}