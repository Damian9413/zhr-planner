using Microsoft.AspNetCore.Mvc;
using ZHRPlanner.Api.Dtos.GoalCoverage;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Route("api/workplans/{workPlanId:int}/goal-coverage")]
public class GoalCoverageController : ControllerBase
{
    private readonly GoalCoverageService _coverage;

    public GoalCoverageController(GoalCoverageService coverage)
    {
        _coverage = coverage;
    }

    [HttpGet]
    public async Task<ActionResult<List<GoalCoverageResponse>>> Get(int workPlanId)
    {
        var report = await _coverage.GetForPlanAsync(workPlanId);
        if (report is null)
            return NotFound();

        return Ok(report);
    }
}
