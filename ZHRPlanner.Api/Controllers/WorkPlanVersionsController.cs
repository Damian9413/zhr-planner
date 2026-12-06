using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ZHRPlanner.Api.Dtos.WorkPlanVersions;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

// versions are history, so there is no POST, PUT or DELETE here
[ApiController]
[Authorize]
[Route("api/workplans/{workPlanId:int}/versions")]
public class WorkPlanVersionsController : ControllerBase
{
    private readonly WorkPlanSnapshotService _snapshots;
    private readonly PlanAccess _access;

    public WorkPlanVersionsController(WorkPlanSnapshotService snapshots, PlanAccess access)
    {
        _snapshots = snapshots;
        _access = access;
    }

    [HttpGet]
    public async Task<ActionResult<List<WorkPlanVersionResponse>>> GetAll(int workPlanId)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null) return denied;

        return Ok(await _snapshots.ListAsync(workPlanId));
    }

    [HttpGet("current")]
    public async Task<ActionResult<WorkPlanVersionContentResponse>> GetCurrent(int workPlanId)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null) return denied;

        var current = await _snapshots.CurrentAsync(workPlanId);
        return current is null ? NotFound() : Ok(current);
    }

    [HttpGet("{version:int}")]
    public async Task<ActionResult<WorkPlanVersionContentResponse>> GetOne(int workPlanId, int version)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null) return denied;

        var snapshot = await _snapshots.GetAsync(workPlanId, version);
        return snapshot is null ? NotFound() : Ok(snapshot);
    }
}
