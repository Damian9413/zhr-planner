using Microsoft.AspNetCore.Mvc;
using ZHRPlanner.Api.Dtos.ActivityGoals;
using ZHRPlanner.Api.Mappings;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Route("api/workplans/{workPlanId:int}/activities/{activityId:int}/goals")]
public class ActivityGoalsController : ControllerBase
{
    private readonly ActivityGoalLinkService _links;

    public ActivityGoalsController(ActivityGoalLinkService links)
    {
        _links = links;
    }

    [HttpPost]
    public async Task<ActionResult<ActivityGoalResponse>> Create(
        int workPlanId,
        int activityId,
        CreateActivityGoalRequest request)
    {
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
            return Conflict();

        return CreatedAtAction(
            nameof(Create),
            new { workPlanId, activityId },
            result.Link!.ToResponse());
    }
}
