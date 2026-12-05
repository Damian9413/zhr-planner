using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ZHRPlanner.Api.Dtos.ActivityGoals;
using ZHRPlanner.Api.Mappings;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize(Roles = AppRoles.Druzynowy)]
[Route("api/workplans/{workPlanId:int}/activities/{activityId:int}/goals")]
public class ActivityGoalsController : ControllerBase
{
    private readonly ActivityGoalLinkService _links;
    private readonly PlanAccess _access;

    public ActivityGoalsController(ActivityGoalLinkService links, PlanAccess access)
    {
        _links = links;
        _access = access;
    }

    [HttpPost]
    public async Task<ActionResult<ActivityGoalResponse>> Create(
        int workPlanId,
        int activityId,
        CreateActivityGoalRequest request)
    {
        var permission = await _access.ForPlanAsync(CurrentUser.From(User), workPlanId);
        var denied = PlanAccessResults.WhenWriting(permission);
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
            return Conflict();

        return CreatedAtAction(
            nameof(Create),
            new { workPlanId, activityId },
            result.Link!.ToResponse());
    }
}
