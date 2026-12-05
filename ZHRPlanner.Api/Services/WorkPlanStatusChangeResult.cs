using ZHRPlanner.Api.Domain.Entities;

namespace ZHRPlanner.Api.Services;

public record WorkPlanStatusChangeResult(WorkPlanStatusChangeStatus Status, WorkPlan? Plan);
