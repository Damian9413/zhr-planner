using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

public static class ReviewNoteRules
{
    // komenda adds notes while it reviews and while the leader fixes the plan
    public static bool CanAdd(UserRole role, WorkPlanStatus status)
    {
        return role == UserRole.KomendaHufca
            && (status == WorkPlanStatus.Submitted || status == WorkPlanStatus.ChangesRequest);
    }

    // answer or close a note only after changes were requested
    public static bool CanAddress(UserRole role, WorkPlanStatus status)
    {
        return role == UserRole.Druzynowy && status == WorkPlanStatus.ChangesRequest;
    }

    // a cell needs both parts and the whole plan needs none
    public static bool IsValidAnchor(DateOnly? date, ScheduleBlock? block)
    {
        return date.HasValue == block.HasValue;
    }
}
