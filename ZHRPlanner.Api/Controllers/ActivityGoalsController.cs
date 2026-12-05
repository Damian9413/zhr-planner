using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Dtos.ActivityGoals;
using ZHRPlanner.Api.Mappings;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/workplans/{workPlanId:int}/activities/{activityId:int}/goals")]
public class ActivityGoalsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ActivityGoalLinkService _links;
    private readonly PlanAccess _access;

    public ActivityGoalsController(AppDbContext context, ActivityGoalLinkService links, PlanAccess access)
    {
        _context = context;
        _links = links;
        _access = access;
    }

    [HttpGet]
    public async Task<ActionResult<List<ActivityGoalListResponse>>> GetAll(int workPlanId, int activityId)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null)
            return denied;

        var activityExists = await _context.Activities
            .AnyAsync(item => item.Id == activityId && item.WorkPlanId == workPlanId);
        if (!activityExists)
            return NotFound();

        // links sorted by goal name
        var links = await _context.ActivityGoals
            .Include(item => item.Goal)
            .Where(item => item.ActivityId == activityId && item.Activity.WorkPlanId == workPlanId)
            .OrderBy(item => item.Goal.Name)
            .ToListAsync();

        return Ok(links.Select(item => item.ToListResponse()).ToList());
    }

    [Authorize(Roles = AppRoles.Druzynowy)]
    [HttpPost]
    public async Task<ActionResult<ActivityGoalResponse>> Create(
        int workPlanId,
        int activityId,
        CreateActivityGoalRequest request)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null)
            return denied;

        var result = await _links.LinkAsync(
            workPlanId,
            activityId,
            request.GoalId!.Value,
            request.Weight!.Value);

        // turn link status into http code
        if (result.Status == ActivityGoalLinkStatus.ActivityMissing)
            return NotFound();

        if (result.Status == ActivityGoalLinkStatus.GoalMissing)
        {
            ModelState.AddModelError(nameof(request.GoalId), "Goal does not belong to this work plan.");
            return ValidationProblem();
        }

        if (result.Status == ActivityGoalLinkStatus.AlreadyLinked)
            return ApiProblems.Of(StatusCodes.Status409Conflict, "goal is already linked to this activity");

        return CreatedAtAction(
            nameof(GetById),
            new { workPlanId, activityId, goalId = result.Link!.GoalId },
            result.Link.ToResponse());
    }

    [HttpGet("{goalId:int}")]
    public async Task<ActionResult<ActivityGoalResponse>> GetById(int workPlanId, int activityId, int goalId)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null)
            return denied;

        var link = await FindLinkAsync(workPlanId, activityId, goalId);
        if (link is null)
            return NotFound();

        return Ok(link.ToResponse());
    }

    [Authorize(Roles = AppRoles.Druzynowy)]
    [HttpPut("{goalId:int}")]
    public async Task<ActionResult<ActivityGoalResponse>> Update(
        int workPlanId,
        int activityId,
        int goalId,
        UpdateActivityGoalRequest request)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null)
            return denied;

        var link = await FindLinkAsync(workPlanId, activityId, goalId);
        if (link is null)
            return NotFound();

        link.Weight = request.Weight!.Value;
        await _context.SaveChangesAsync();

        return Ok(link.ToResponse());
    }

    [Authorize(Roles = AppRoles.Druzynowy)]
    [HttpDelete("{goalId:int}")]
    public async Task<IActionResult> Delete(int workPlanId, int activityId, int goalId)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null)
            return denied;

        var link = await FindLinkAsync(workPlanId, activityId, goalId);
        if (link is null)
            return NotFound();

        _context.ActivityGoals.Remove(link);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private Task<ActivityGoal?> FindLinkAsync(int workPlanId, int activityId, int goalId)
    {
        return _context.ActivityGoals.FirstOrDefaultAsync(item =>
            item.ActivityId == activityId &&
            item.GoalId == goalId &&
            item.Activity.WorkPlanId == workPlanId);
    }
}
