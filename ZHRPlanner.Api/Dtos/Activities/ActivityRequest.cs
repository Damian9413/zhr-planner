using System.ComponentModel.DataAnnotations;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Domain.Rules;

namespace ZHRPlanner.Api.Dtos.Activities;

public record ActivityRequest(
    [Required, MaxLength(200)] string Name,
    [MaxLength(1000)] string? Description,
    [Required] DateOnly? StartDate,
    [Required] ScheduleBlock? StartBlock,
    [Required] DateOnly? EndDate,
    [Required] ScheduleBlock? EndBlock,
    TimeOnly? StartTime,
    TimeOnly? EndTime,
    [Range(0, 1000)] int? Order,
    [MaxLength(200)] string? Location,
    [MaxLength(1000)] string? NeededItems,
    [Required, Range(0, 100)] int? HelperCount,
    [MaxLength(100)] string? ResponsiblePerson,
    int? ResponsibleStaffId,
    [MaxLength(1000)] string? SafetyNotes,
    [MaxLength(50)] List<ActivityStepRequest>? Steps
) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (!ActivityRules.HasResponsible(ResponsibleStaffId, ResponsiblePerson))
        {
            yield return new ValidationResult(
                "Choose a staff member or type a responsible person.",
                new[] { nameof(ResponsibleStaffId), nameof(ResponsiblePerson) }
            );
        }

        if ((Steps ?? []).Any(step => !ActivityRules.HasUniqueGoals((step.Goals ?? []).Select(goal => goal.GoalId ?? 0))))
        {
            yield return new ValidationResult("A point can have the same goal only once.", new[] { nameof(Steps) });
        }

        if (StartDate is null || StartBlock is null || EndDate is null || EndBlock is null)
            yield break;

        var range = ScheduleRules.ActivityRange(
            new ScheduleCell(StartDate.Value, StartBlock.Value),
            new ScheduleCell(EndDate.Value, EndBlock.Value),
            StartTime,
            EndTime);
        foreach (var result in range)
            yield return result;
    }
}
