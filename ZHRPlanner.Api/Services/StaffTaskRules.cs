using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

public static class StaffTaskRules
{
    // new tasks and deletes only while the plan can be edited, after approval it needs a new round
    public static bool CanAddOrRemove(UserRole role, WorkPlanStatus status)
    {
        return role == UserRole.Druzynowy
            && status is WorkPlanStatus.Draft or WorkPlanStatus.ChangesRequest;
    }
}
