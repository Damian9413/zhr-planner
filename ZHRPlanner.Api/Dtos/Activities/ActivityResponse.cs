namespace ZHRPlanner.Api.Dtos.Activities;

public record ActivityResponse(
    int Id,
    string Name,
    string? Description,
    DateOnly Date,
    TimeOnly StartTime,
    TimeOnly EndTime,
    string? Location,
    string? NeededItems,
    int HelperCount,
    string ResponsiblePerson,
    string? ReviewerFeedback,
    string? SafetyNotes,
    int WorkPlanId
);
