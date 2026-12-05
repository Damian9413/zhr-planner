using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

public class WorkPlanStatusService
{
    private readonly AppDbContext _context;

    public WorkPlanStatusService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<WorkPlanStatusChangeResult> ChangeAsync(int workPlanId, WorkPlanStatus target)
    {
        var plan = await _context.WorkPlans.FindAsync(workPlanId);
        if (plan is null)
            return new WorkPlanStatusChangeResult(WorkPlanStatusChangeStatus.PlanMissing, null);

        // reject a status jump
        if (!WorkPlanStatusFlow.CanChange(plan.Status, target))
            return new WorkPlanStatusChangeResult(WorkPlanStatusChangeStatus.NotAllowed, null);

        plan.Status = target;
        await _context.SaveChangesAsync();

        return new WorkPlanStatusChangeResult(WorkPlanStatusChangeStatus.Changed, plan);
    }
}
