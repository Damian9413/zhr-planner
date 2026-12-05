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
    public async Task<ActionResult<ActivityResponse>> Create(int workPlanId, CreateActivityRequest request)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null) return denied;

        var workPlan = await _context.WorkPlans.FindAsync(workPlanId);
        if (workPlan is null) return NotFound();

        var date = request.Date!.Value;

        // date must fall inside the trip
        if (date < workPlan.StartDate || date > workPlan.EndDate)
        {
            ModelState.AddModelError(nameof(request.Date), "Date must be inside the work plan dates.");
            return ValidationProblem();
        }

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
    public async Task<ActionResult<ActivityResponse>> Update(int workPlanId, int id, UpdateActivityRequest request)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null) return denied;

        var workPlan = await _context.WorkPlans.FindAsync(workPlanId);
        if (workPlan is null) return NotFound();

        var activity = await _context.Activities
            .FirstOrDefaultAsync(a => a.Id == id && a.WorkPlanId == workPlanId);
        if (activity is null) return NotFound();

        var date = request.Date!.Value;

        // date must fall inside the trip
        if (date < workPlan.StartDate || date > workPlan.EndDate)
        {
            ModelState.AddModelError(nameof(request.Date), "Date must be inside the work plan dates.");
            return ValidationProblem();
        }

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
}
