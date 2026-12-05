using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ZHRPlanner.Api.Dtos.GoalCoverage;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/workplans/{workPlanId:int}/goal-coverage")]
public class GoalCoverageController : ControllerBase
{
    private readonly GoalCoverageService _coverage;
    private readonly PlanAccess _access;

    public GoalCoverageController(GoalCoverageService coverage, PlanAccess access)
    {
        _coverage = coverage;
        _access = access;
    }

    [HttpGet]
    public async Task<ActionResult<List<GoalCoverageResponse>>> Get(int workPlanId)
    {
        var permission = await _access.ForPlanAsync(CurrentUser.From(User), workPlanId);
        var denied = PlanAccessResults.WhenReading(permission);
        if (denied is not null)
            return denied;

        var report = await _coverage.GetForPlanAsync(workPlanId);
        if (report is null)
            return NotFound();

        return Ok(report);
    }
}
