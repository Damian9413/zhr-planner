using System.ComponentModel.DataAnnotations;
using ZHRPlanner.Api.Domain.Rules;

namespace ZHRPlanner.Api.Dtos.Activities;

public record ActivityRequest(
    [Required, MaxLength(200)] string Name,
    [MaxLength(1000)] string? Description,
    [Required] DateOnly? Date,
    [Required] TimeOnly? StartTime,
    [Required] TimeOnly? EndTime,
    [MaxLength(200)] string? Location,
    [MaxLength(1000)] string? NeededItems,
    [Required, Range(0, 100)] int? HelperCount,
    [Required, MaxLength(100)] string ResponsiblePerson,
    [MaxLength(1000)] string? SafetyNotes
) : IValidatableObject
{
    // activity must end after it starts
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        return ScheduleRules.EndAfterStart(StartTime, EndTime, nameof(StartTime), nameof(EndTime));
    }
}
