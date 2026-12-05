using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

public static class PlanAccessRules
{
    public static PlanPermission For(UserRole role, bool sameTroop, bool sameHufiec, WorkPlanStatus status)
    {
        if (!CanSee(role, sameTroop, sameHufiec))
            return PlanPermission.Hidden;

        if (role == UserRole.Druzynowy)
        {
            // edit only in draft or changes request
            if (status is WorkPlanStatus.Draft or WorkPlanStatus.ChangesRequest)
                return PlanPermission.Edit;

            return PlanPermission.Locked;
        }

        return PlanPermission.ReadOnly;
    }

    // commandant sees all and komenda its hufiec
    private static bool CanSee(UserRole role, bool sameTroop, bool sameHufiec)
    {
        return role switch
        {
            UserRole.KomendantChoragwi => true,
            UserRole.KomendaHufca => sameHufiec,
            UserRole.Druzynowy => sameTroop,
            _ => false
        };
    }
}
