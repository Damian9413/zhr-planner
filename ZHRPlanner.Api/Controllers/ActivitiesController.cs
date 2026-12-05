using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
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
            .OrderBy(a => a.Date)
            .ThenBy(a => a.StartTime)
            .ToListAsync();

        return Ok(activities.Select(a => a.ToResponse()).ToList());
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

        var date = request.Date!.Value;
        var outside = OutsideTrip(workPlan, date);
        if (outside is not null) return outside;

        var activity = new Activity
        {
            Name = request.Name,
            Description = request.Description,
            Date = date,
            StartTime = request.StartTime!.Value,
            EndTime = request.EndTime!.Value,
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

        var date = request.Date!.Value;
        var outside = OutsideTrip(workPlan, date);
        if (outside is not null) return outside;

        activity.Name = request.Name;
        activity.Description = request.Description;
        activity.Date = date;
        activity.StartTime = request.StartTime!.Value;
        activity.EndTime = request.EndTime!.Value;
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

    [HttpPut("{id:int}/feedback")]
    [Authorize(Roles = AppRoles.KomendaHufca)]
    public async Task<ActionResult<ActivityResponse>> UpdateFeedback(
        int workPlanId,
        int id,
        UpdateActivityFeedbackRequest request)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null)
            return denied;

        var workPlan = await _context.WorkPlans.FindAsync(workPlanId);
        if (workPlan is null)
            return NotFound();

        // feedback only while the plan is submitted
        if (workPlan.Status != WorkPlanStatus.Submitted)
            return ApiProblems.Of(StatusCodes.Status409Conflict, "feedback can be written only while the plan is submitted");

        var activity = await _context.Activities
            .FirstOrDefaultAsync(a => a.Id == id && a.WorkPlanId == workPlanId);
        if (activity is null)
            return NotFound();

        activity.ReviewerFeedback = request.Feedback;
        await _context.SaveChangesAsync();

        return Ok(activity.ToResponse());
    }

    // date must fall inside the trip
    private ActionResult? OutsideTrip(WorkPlan workPlan, DateOnly date)
    {
        if (date >= workPlan.StartDate && date <= workPlan.EndDate)
            return null;

        ModelState.AddModelError(nameof(ActivityRequest.Date), "Date must be inside the work plan dates.");
        return ValidationProblem();
    }
}
