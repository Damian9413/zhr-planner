using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.Activities;

public record ActivityStepRequest(
    [Required, MaxLength(500)] string Text,
    int? ResponsibleStaffId,
    [MaxLength(20)] List<StepGoalRequest>? Goals
);
