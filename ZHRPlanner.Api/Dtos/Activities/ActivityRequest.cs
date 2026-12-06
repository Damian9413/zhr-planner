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
    [Required, MaxLength(100)] string ResponsiblePerson,
    [MaxLength(1000)] string? SafetyNotes
) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (StartDate is null || StartBlock is null || EndDate is null || EndBlock is null)
            return [];

        return ScheduleRules.ActivityRange(
            new ScheduleCell(StartDate.Value, StartBlock.Value),
            new ScheduleCell(EndDate.Value, EndBlock.Value),
            StartTime,
            EndTime);
    }
}
