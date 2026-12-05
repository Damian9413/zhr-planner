using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

public class PlanAccess
{
    private readonly AppDbContext _context;

    public PlanAccess(AppDbContext context)
    {
        _context = context;
    }

    public IQueryable<WorkPlan> VisiblePlans(CurrentUser user)
    {
        var plans = _context.WorkPlans.AsQueryable();
        return user.Role switch
        {
            UserRole.KomendantChoragwi => plans,
            UserRole.KomendaHufca => plans.Where(wp => wp.Troop.HufiecId == user.HufiecId),
            UserRole.Druzynowy => plans.Where(wp => wp.TroopId == user.TroopId),
            _ => plans.Where(wp => false)
        };
    }

    public IQueryable<Troop> VisibleTroops(CurrentUser user)
    {
        var troops = _context.Troops.AsQueryable();
        return user.Role switch
        {
            UserRole.KomendantChoragwi => troops,
            UserRole.KomendaHufca => troops.Where(t => t.HufiecId == user.HufiecId),
            UserRole.Druzynowy => troops.Where(t => t.Id == user.TroopId),
            _ => troops.Where(t => false)
        };
    }

    public async Task<PlanPermission> ForPlanAsync(CurrentUser user, int workPlanId)
    {
        var plan = await _context.WorkPlans
            .Where(wp => wp.Id == workPlanId)
            .Select(wp => new { wp.TroopId, wp.Status, wp.Troop.HufiecId })
            .FirstOrDefaultAsync();

        if (plan is null)
            return PlanPermission.Missing;

        if (!CanSee(user, plan.TroopId, plan.HufiecId))
            return PlanPermission.Hidden;

        if (user.Role == UserRole.Druzynowy && user.TroopId == plan.TroopId)
        {
            // edit only in draft or changes request
            if (plan.Status is WorkPlanStatus.Draft or WorkPlanStatus.ChangesRequest)
                return PlanPermission.Edit;

            return PlanPermission.Locked;
        }

        return PlanPermission.ReadOnly;
    }

    // komenda sees its hufiec and the commandant sees all
    private static bool CanSee(CurrentUser user, int troopId, int hufiecId)
    {
        return user.Role switch
        {
            UserRole.KomendantChoragwi => true,
            UserRole.KomendaHufca => user.HufiecId == hufiecId,
            UserRole.Druzynowy => user.TroopId == troopId,
            _ => false
        };
    }
}
