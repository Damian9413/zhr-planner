using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.ActivityGoals;

// weight from 1 to 5
public record CreateActivityGoalRequest(
    [Required] int? GoalId,
    [Required, Range(1, 5)] int? Weight
);
