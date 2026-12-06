using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Dtos.Activities;

public record ActivityResponse(
    int Id,
    string Name,
    string? Description,
    DateOnly StartDate,
    ScheduleBlock StartBlock,
    DateOnly EndDate,
    ScheduleBlock EndBlock,
    int Order,
    TimeOnly? StartTime,
    TimeOnly? EndTime,
    string? Location,
    string? NeededItems,
    int HelperCount,
    string? ResponsiblePerson,
    int? ResponsibleStaffId,
    string? SafetyNotes,
    List<ActivityStepResponse> Steps,
    int WorkPlanId
);
