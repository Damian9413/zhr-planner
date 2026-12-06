using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Dtos.StaffTasks;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

// one list of tasks, the staff tab and the activity panel both read it
[ApiController]
[Authorize]
[Route("api/workplans/{workPlanId:int}/tasks")]
public class StaffTasksController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly PlanAccess _access;

    public StaffTasksController(AppDbContext context, PlanAccess access)
    {
        _context = context;
        _access = access;
    }

    [HttpGet]
    public async Task<ActionResult<List<StaffTaskResponse>>> GetAll(int workPlanId)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null) return denied;

        var tasks = await _context.StaffTasks
            .Where(t => t.WorkPlanId == workPlanId)
            .OrderBy(t => t.IsDone)
            .ThenBy(t => t.CreatedAt)
            .ToListAsync();

        return Ok(tasks.Select(ToResponse).ToList());
    }

    [HttpPost]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<StaffTaskResponse>> Create(int workPlanId, StaffTaskRequest request)
    {
        var denied = await CannotAddOrRemoveAsync(workPlanId);
        if (denied is not null) return denied;

        var foreign = await ForeignLinksAsync(workPlanId, request);
        if (foreign is not null) return foreign;

        var task = new StaffTask
        {
            Text = request.Text,
            StaffMemberId = request.StaffMemberId!.Value,
            ActivityId = request.ActivityId,
            CreatedAt = DateTime.UtcNow,
            WorkPlanId = workPlanId
        };
        _context.StaffTasks.Add(task);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAll), new { workPlanId }, ToResponse(task));
    }

    // a change works in every status, also after approval
    [HttpPut("{id:int}")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<StaffTaskResponse>> Update(int workPlanId, int id, StaffTaskRequest request)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null) return denied;

        var task = await FindAsync(workPlanId, id);
        if (task is null) return NotFound();

        var foreign = await ForeignLinksAsync(workPlanId, request);
        if (foreign is not null) return foreign;

        task.Text = request.Text;
        task.StaffMemberId = request.StaffMemberId!.Value;
        task.ActivityId = request.ActivityId;
        await _context.SaveChangesAsync();

        return Ok(ToResponse(task));
    }

    [HttpPatch("{id:int}/done")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<StaffTaskResponse>> SetDone(int workPlanId, int id, StaffTaskDoneRequest request)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null) return denied;

        var task = await FindAsync(workPlanId, id);
        if (task is null) return NotFound();

        task.IsDone = request.IsDone!.Value;
        await _context.SaveChangesAsync();

        return Ok(ToResponse(task));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<IActionResult> Delete(int workPlanId, int id)
    {
        var denied = await CannotAddOrRemoveAsync(workPlanId);
        if (denied is not null) return denied;

        var task = await FindAsync(workPlanId, id);
        if (task is null) return NotFound();

        _context.StaffTasks.Remove(task);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private async Task<ActionResult?> CannotAddOrRemoveAsync(int workPlanId)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null) return denied;

        var status = await _context.WorkPlans.Where(wp => wp.Id == workPlanId).Select(wp => wp.Status).FirstAsync();
        if (!StaffTaskRules.CanAddOrRemove(CurrentUser.From(User).Role, status))
            return ApiProblems.Of(StatusCodes.Status409Conflict, "Tasks can be added or removed only while the plan can be edited");

        return null;
    }

    // the person and the activity must belong to this plan
    private async Task<ActionResult?> ForeignLinksAsync(int workPlanId, StaffTaskRequest request)
    {
        if (!await _context.StaffMembers.AnyAsync(s => s.Id == request.StaffMemberId && s.WorkPlanId == workPlanId))
            ModelState.AddModelError(nameof(StaffTaskRequest.StaffMemberId), "The person must be on the staff of this plan.");

        if (request.ActivityId is not null
            && !await _context.Activities.AnyAsync(a => a.Id == request.ActivityId && a.WorkPlanId == workPlanId))
            ModelState.AddModelError(nameof(StaffTaskRequest.ActivityId), "The activity must be on this plan.");

        return ModelState.IsValid ? null : ValidationProblem();
    }

    private Task<StaffTask?> FindAsync(int workPlanId, int id)
    {
        return _context.StaffTasks.FirstOrDefaultAsync(t => t.Id == id && t.WorkPlanId == workPlanId);
    }

    private static StaffTaskResponse ToResponse(StaffTask t)
    {
        return new StaffTaskResponse(t.Id, t.Text, t.IsDone, t.StaffMemberId, t.ActivityId, t.CreatedAt, t.WorkPlanId);
    }
}
