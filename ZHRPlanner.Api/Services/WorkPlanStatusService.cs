using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

public class WorkPlanStatusService
{
    private readonly AppDbContext _context;
    private readonly ReviewNoteService _notes;
    private readonly WorkPlanStatusPublisher _publisher;

    public WorkPlanStatusService(AppDbContext context, ReviewNoteService notes, WorkPlanStatusPublisher publisher)
    {
        _context = context;
        _notes = notes;
        _publisher = publisher;
    }

    // status, closed notes, a version and notifications are saved together or not at all
    public async Task<WorkPlanStatusChangeResult> ChangeAsync(
        int workPlanId,
        WorkPlanStatus target,
        int userId,
        string? reviewComment = null)
    {
        var plan = await _context.WorkPlans.FindAsync(workPlanId);
        if (plan is null)
            return new WorkPlanStatusChangeResult(WorkPlanStatusChangeStatus.PlanMissing, null);

        // reject a status jump, a rejected change tells nobody
        if (!WorkPlanStatusFlow.CanChange(plan.Status, target))
            return new WorkPlanStatusChangeResult(WorkPlanStatusChangeStatus.NotAllowed, plan);

        var from = plan.Status;
        plan.Status = target;
        if (target == WorkPlanStatus.ChangesRequest)
            await _notes.CloseRoundAsync(plan.Id, userId, reviewComment);

        var hufiecId = await _context.Troops
            .Where(t => t.Id == plan.TroopId)
            .Select(t => t.HufiecId)
            .FirstAsync();

        await _publisher.PublishAsync(new WorkPlanStatusChanged(
            plan.Id, plan.TroopId, hufiecId, from, target, userId, DateTime.UtcNow));

        await _context.SaveChangesAsync();

        return new WorkPlanStatusChangeResult(WorkPlanStatusChangeStatus.Changed, plan);
    }
}
