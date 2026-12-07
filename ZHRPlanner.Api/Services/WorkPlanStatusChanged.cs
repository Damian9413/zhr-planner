using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

// the event of the observer pattern: a plan moved from one status to another
public record WorkPlanStatusChanged(
    int WorkPlanId,
    int TroopId,
    int HufiecId,
    WorkPlanStatus From,
    WorkPlanStatus To,
    int ChangedByUserId,
    DateTime ChangedAt);
