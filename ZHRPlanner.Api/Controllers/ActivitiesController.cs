using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Domain.Rules;
using ZHRPlanner.Api.Dtos.Activities;
using ZHRPlanner.Api.Mappings;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/workplans/{workPlanId:int}/activities")]
public class ActivitiesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly PlanAccess _access;

    public ActivitiesController(AppDbContext context, PlanAccess access)
    {
        _context = context;
        _access = access;
    }

    [HttpGet]
    public async Task<ActionResult<List<ActivityResponse>>> GetAll(int workPlanId)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null) return denied;

        var activities = await _context.Activities
            .Where(a => a.WorkPlanId == workPlanId)
            .ToListAsync();

        return Ok(ScheduleOrder.Sort(activities).Select(a => a.ToResponse()).ToList());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ActivityResponse>> GetById(int workPlanId, int id)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null) return denied;

        var activity = await _context.Activities
            .FirstOrDefaultAsync(a => a.Id == id && a.WorkPlanId == workPlanId);
        if (activity is null) return NotFound();

        return Ok(activity.ToResponse());
    }

    [HttpPost]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<ActivityResponse>> Create(int workPlanId, ActivityRequest request)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null) return denied;

        var workPlan = await _context.WorkPlans.FindAsync(workPlanId);
        if (workPlan is null) return NotFound();

        var outside = OutsideTrip(workPlan, request);
        if (outside is not null) return outside;

        var startDate = request.StartDate!.Value;
        var startBlock = request.StartBlock!.Value;
        var activity = new Activity
        {
            Name = request.Name,
            Description = request.Description,
            StartDate = startDate,
            StartBlock = startBlock,
            EndDate = request.EndDate!.Value,
            EndBlock = request.EndBlock!.Value,
            Order = request.Order ?? await NextOrderAsync(workPlanId, startDate, startBlock),
            StartTime = request.StartTime,
            EndTime = request.EndTime,
            Location = request.Location,
            NeededItems = request.NeededItems,
            HelperCount = request.HelperCount!.Value,
            ResponsiblePerson = request.ResponsiblePerson,
            SafetyNotes = request.SafetyNotes,
            WorkPlanId = workPlanId
        };

        _context.Activities.Add(activity);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { workPlanId, id = activity.Id }, activity.ToResponse());
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<ActivityResponse>> Update(int workPlanId, int id, ActivityRequest request)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null) return denied;

        var workPlan = await _context.WorkPlans.FindAsync(workPlanId);
        if (workPlan is null) return NotFound();

        var activity = await _context.Activities
            .FirstOrDefaultAsync(a => a.Id == id && a.WorkPlanId == workPlanId);
        if (activity is null) return NotFound();

        var outside = OutsideTrip(workPlan, request);
        if (outside is not null) return outside;

        var startDate = request.StartDate!.Value;
        var startBlock = request.StartBlock!.Value;
        var sameCell = activity.StartDate == startDate && activity.StartBlock == startBlock;

        // no order keeps the place or goes last in a new cell
        activity.Order = request.Order
            ?? (sameCell ? activity.Order : await NextOrderAsync(workPlanId, startDate, startBlock));
        activity.Name = request.Name;
        activity.Description = request.Description;
        activity.StartDate = startDate;
        activity.StartBlock = startBlock;
        activity.EndDate = request.EndDate!.Value;
        activity.EndBlock = request.EndBlock!.Value;
        activity.StartTime = request.StartTime;
        activity.EndTime = request.EndTime;
        activity.Location = request.Location;
        activity.NeededItems = request.NeededItems;
        activity.HelperCount = request.HelperCount!.Value;
        activity.ResponsiblePerson = request.ResponsiblePerson;
        activity.SafetyNotes = request.SafetyNotes;
        await _context.SaveChangesAsync();

        return Ok(activity.ToResponse());
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<IActionResult> Delete(int workPlanId, int id)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null) return denied;

        var activity = await _context.Activities
            .FirstOrDefaultAsync(a => a.Id == id && a.WorkPlanId == workPlanId);
        if (activity is null) return NotFound();

        // links go with the activity
        _context.Activities.Remove(activity);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // start and end must fall inside the trip
    private ActionResult? OutsideTrip(WorkPlan workPlan, ActivityRequest request)
    {
        if (!ScheduleRules.InsideTrip(request.StartDate!.Value, workPlan.StartDate, workPlan.EndDate))
            ModelState.AddModelError(nameof(ActivityRequest.StartDate), "Start date must be inside the work plan dates.");

        if (!ScheduleRules.InsideTrip(request.EndDate!.Value, workPlan.StartDate, workPlan.EndDate))
            ModelState.AddModelError(nameof(ActivityRequest.EndDate), "End date must be inside the work plan dates.");

        return ModelState.IsValid ? null : ValidationProblem();
    }

    // new activity goes last in its start cell
    private async Task<int> NextOrderAsync(int workPlanId, DateOnly date, ScheduleBlock block)
    {
        var last = await _context.Activities
            .Where(a => a.WorkPlanId == workPlanId && a.StartDate == date && a.StartBlock == block)
            .MaxAsync(a => (int?)a.Order);
        return last is null ? 0 : last.Value + 1;
    }
}
