using Microsoft.AspNetCore.Mvc;
using ZHRPlanner.Api.Dtos.WorkPlans;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Route("api/workplans/{id:int}/summary")]
public class WorkPlanSummaryController : ControllerBase
{
    private readonly WorkPlanSummaryService _summary;

    public WorkPlanSummaryController(WorkPlanSummaryService summary)
    {
        _summary = summary;
    }

    [HttpGet]
    public async Task<ActionResult<WorkPlanSummaryResponse>> Get(int id)
    {
        var summary = await _summary.GetAsync(id);
        if (summary is null)
            return NotFound();

        return Ok(summary);
    }
}
