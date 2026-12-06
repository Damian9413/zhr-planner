using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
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
        var workPlans = await _access.VisiblePlans(CurrentUser.From(User))
            .OrderBy(wp => wp.StartDate)
            .ToListAsync();

        return Ok(workPlans.Select(wp => wp.ToResponse()).ToList());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<WorkPlanResponse>> GetById(int id)
    {
        var denied = await _access.Reading(User, id);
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
            return ApiProblems.Of(StatusCodes.Status403Forbidden, "you can change plans only for your own troop");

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

    [HttpPut("{id:int}")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<WorkPlanResponse>> Update(int id, UpdateWorkPlanRequest request)
    {
        var denied = await _access.Writing(User, id);
        if (denied is not null)
            return denied;

        var workPlan = await _context.WorkPlans.FindAsync(id);
        if (workPlan is null)
            return NotFound();

        var start = request.StartDate!.Value;
        var end = request.EndDate!.Value;
        var activityOutside = await _context.Activities.AnyAsync(a =>
            a.WorkPlanId == id && (a.StartDate < start || a.EndDate > end));
        if (activityOutside)
        {
            ModelState.AddModelError(nameof(request.StartDate), "Existing activities must stay inside the new dates.");
            return ValidationProblem();
        }

        workPlan.Name = request.Name;
        workPlan.TripType = request.TripType!.Value;
        workPlan.StartDate = start;
        workPlan.EndDate = end;
        workPlan.Location = request.Location;
        workPlan.DailySchedule = request.DailySchedule;
        workPlan.Characteristics = request.Characteristics;
        await _context.SaveChangesAsync();

        return Ok(workPlan.ToResponse());
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<IActionResult> Delete(int id)
    {
        var denied = await _access.Writing(User, id);
        if (denied is not null)
            return denied;

        var workPlan = await _context.WorkPlans.FindAsync(id);
        if (workPlan is null)
            return NotFound();

        // delete only a draft
        if (workPlan.Status != WorkPlanStatus.Draft)
            return ApiProblems.Of(StatusCodes.Status409Conflict, "plan was already reviewed, it cannot be deleted");

        _context.WorkPlans.Remove(workPlan);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpPost("{id:int}/submit")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<WorkPlanResponse>> Submit(int id)
    {
        var denied = await _access.Reading(User, id);
        if (denied is not null)
            return denied;

        return await Change(id, WorkPlanStatus.Submitted);
    }

    [HttpPost("{id:int}/request-changes")]
    [Authorize(Roles = AppRoles.KomendaHufca)]
    public async Task<ActionResult<WorkPlanResponse>> RequestChanges(
        int id,
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] RequestChangesRequest? request)
    {
        var denied = await _access.Reading(User, id);
        if (denied is not null)
            return denied;

        return await Change(id, WorkPlanStatus.ChangesRequest, request?.ReviewComment);
    }

    [HttpPost("{id:int}/approve")]
    [Authorize(Roles = AppRoles.KomendaHufca)]
    public async Task<ActionResult<WorkPlanResponse>> Approve(int id)
    {
        var denied = await _access.Reading(User, id);
        if (denied is not null)
            return denied;

        return await Change(id, WorkPlanStatus.Approved);
    }

    // every change knows who made it, the observers need the author
    private async Task<ActionResult<WorkPlanResponse>> Change(int id, WorkPlanStatus target, string? reviewComment = null)
    {
        var result = await _status.ChangeAsync(id, target, CurrentUser.From(User).Id, reviewComment);

        if (result.Status == WorkPlanStatusChangeStatus.PlanMissing)
            return NotFound();

        if (result.Status == WorkPlanStatusChangeStatus.NotAllowed)
            return ApiProblems.Of(
                StatusCodes.Status409Conflict,
                $"cannot change status from {result.Plan!.Status} to {target}");

        return Ok(result.Plan!.ToResponse());
    }

}