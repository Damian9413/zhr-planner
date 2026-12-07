using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

public static class NotificationRules
{
    // the person who has the next move hears about it, the commandant only reads plans so he gets nothing
    public static UserRole? RecipientRole(WorkPlanStatus to)
    {
        return to switch
        {
            WorkPlanStatus.Submitted => UserRole.KomendaHufca,
            WorkPlanStatus.ChangesRequest or WorkPlanStatus.Approved => UserRole.Druzynowy,
            _ => null
        };
    }
}
