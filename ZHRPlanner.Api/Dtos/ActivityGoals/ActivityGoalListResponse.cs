namespace ZHRPlanner.Api.Dtos.ActivityGoals;

public record ActivityGoalListResponse(
    int GoalId,
    string Name,
    int Weight
);
