namespace ZHRPlanner.Api.Dtos.Patrols;

public record PatrolResponse(
    int Id,
    string Name,
    int MemberCount,
    string? LeaderName,
    string? Notes,
    int WorkPlanId
);
