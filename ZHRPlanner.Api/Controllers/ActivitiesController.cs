using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Dtos.Activities;
using ZHRPlanner.Api.Mappings;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Route("api/workplans/{workPlanId:int}/activities")]
public class ActivitiesController : ControllerBase
{
    private readonly AppDbContext _context;

    public ActivitiesController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<List<ActivityResponse>>> GetAll(int workPlanId)
    {
        var workPlanExists = await _context.WorkPlans.AnyAsync(wp => wp.Id == workPlanId);
        if (!workPlanExists) return NotFound();

        var activities = await _context.Activities
            .Where(a => a.WorkPlanId == workPlanId)
            .ToListAsync();

        return Ok(activities.Select(a => a.ToResponse()).ToList());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ActivityResponse>> GetById(int workPlanId, int id)
    {
        var activity = await _context.Activities
            .FirstOrDefaultAsync(a => a.Id == id && a.WorkPlanId == workPlanId);
        if (activity is null) return NotFound();

        return Ok(activity.ToResponse());
    }

    [HttpPost]
    public async Task<ActionResult<ActivityResponse>> Create(int workPlanId, CreateActivityRequest request)
    {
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
}
