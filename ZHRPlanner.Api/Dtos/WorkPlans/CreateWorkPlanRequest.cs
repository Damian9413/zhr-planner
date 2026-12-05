using System.ComponentModel.DataAnnotations;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Domain.Rules;

namespace ZHRPlanner.Api.Dtos.WorkPlans;

public record CreateWorkPlanRequest(
    [Required, MaxLength(100)] string Name,
    [Required] TripType? TripType,
    [Required] DateOnly? StartDate,
    [Required] DateOnly? EndDate,
    [MaxLength(200)] string? Location,
    [MaxLength(4000)] string? DailySchedule,
    [MaxLength(2000)] string? Characteristics,
    [Required] int? TroopId
) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        return ScheduleRules.EndAfterStart(StartDate, EndDate, nameof(StartDate), nameof(EndDate));
    }
}