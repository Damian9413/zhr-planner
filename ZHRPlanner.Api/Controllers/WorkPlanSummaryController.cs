using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ZHRPlanner.Api.Dtos.WorkPlans;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/workplans/{id:int}/summary")]
public class WorkPlanSummaryController : ControllerBase
{
    private readonly WorkPlanSummaryService _summary;
    private readonly PlanAccess _access;

    public WorkPlanSummaryController(WorkPlanSummaryService summary, PlanAccess access)
    {
        _summary = summary;
        _access = access;
    }

    [HttpGet]
    public async Task<ActionResult<WorkPlanSummaryResponse>> Get(int id)
    {
        var permission = await _access.ForPlanAsync(CurrentUser.From(User), id);
        var denied = PlanAccessResults.WhenReading(permission);
        if (denied is not null)
            return denied;

        var summary = await _summary.GetAsync(id);
        if (summary is null)
            return NotFound();

        return Ok(summary);
    }
}
