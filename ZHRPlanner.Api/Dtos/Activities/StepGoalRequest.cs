using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.Activities;

public record StepGoalRequest([Required] int? GoalId, [Required, Range(1, 5)] int? Weight);
