using ZHRPlanner.Api.Domain.Entities;

namespace ZHRPlanner.Api.Services;

public record ActivityGoalLinkResult(ActivityGoalLinkStatus Status, ActivityGoal? Link);
