using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.ActivityGoals;

public record UpdateActivityGoalRequest([Required, Range(1, 5)] int? Weight);
