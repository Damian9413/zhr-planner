using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

public class WorkPlanStatusService
{
    private readonly AppDbContext _context;
    private readonly ReviewNoteService _notes;

    public WorkPlanStatusService(AppDbContext context, ReviewNoteService notes)
    {
        _context = context;
        _notes = notes;
    }

    public async Task<WorkPlanStatusChangeResult> ChangeAsync(
        int workPlanId,
        WorkPlanStatus target,
        int? userId = null,
        string? reviewComment = null)
    {
        var plan = await _context.WorkPlans.FindAsync(workPlanId);
        if (plan is null)
            return new WorkPlanStatusChangeResult(WorkPlanStatusChangeStatus.PlanMissing, null);

        // reject a status jump
        if (!WorkPlanStatusFlow.CanChange(plan.Status, target))
            return new WorkPlanStatusChangeResult(WorkPlanStatusChangeStatus.NotAllowed, plan);

        plan.Status = target;
        if (target == WorkPlanStatus.ChangesRequest)
            await _notes.CloseRoundAsync(plan.Id, userId!.Value, reviewComment);

        await _context.SaveChangesAsync();

        return new WorkPlanStatusChangeResult(WorkPlanStatusChangeStatus.Changed, plan);
    }
}
