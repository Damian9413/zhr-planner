namespace ZHRPlanner.Api.Dtos.ActivityGoals;

public record ActivityGoalResponse(
    int ActivityId,
    int GoalId,
    int Weight
);
