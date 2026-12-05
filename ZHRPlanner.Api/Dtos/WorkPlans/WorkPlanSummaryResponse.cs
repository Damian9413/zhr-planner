using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Dtos.Patrols;

namespace ZHRPlanner.Api.Dtos.WorkPlans;

public record WorkPlanSummaryResponse(
    int Id,
    string Name,
    WorkPlanStatus Status,
    TripType TripType,
    DateOnly StartDate,
    DateOnly EndDate,
    int TotalMembers,
    int PatrolCount,
    List<PatrolResponse> Patrols,
    int GoalCount,
    int ActivityCount,
    int CoveredGoalCount,
    int CoveredGoalPercent
);
