namespace ZHRPlanner.Api.Dtos.Patrols;

public record PatrolResponse(
    int Id,
    string Name,
    int MemberCount,
    string? Notes,
    int WorkPlanId
);
