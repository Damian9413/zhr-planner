using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

public static class WorkPlanStatusFlow
{
    // only these status changes are allowed
    public static bool CanChange(WorkPlanStatus from, WorkPlanStatus to)
    {
        if (from == WorkPlanStatus.Draft && to == WorkPlanStatus.Submitted)
            return true;

        if (from == WorkPlanStatus.Submitted && to == WorkPlanStatus.ChangesRequest)
            return true;

        if (from == WorkPlanStatus.Submitted && to == WorkPlanStatus.Approved)
            return true;

        if (from == WorkPlanStatus.ChangesRequest && to == WorkPlanStatus.Submitted)
            return true;

        return false;
    }
}
