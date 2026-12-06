using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

public static class ReviewNoteRules
{
    // add a note only on a submitted plan
    public static bool CanAdd(UserRole role, WorkPlanStatus status)
    {
        return role == UserRole.KomendaHufca && status == WorkPlanStatus.Submitted;
    }

    // address a note only after changes were requested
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
