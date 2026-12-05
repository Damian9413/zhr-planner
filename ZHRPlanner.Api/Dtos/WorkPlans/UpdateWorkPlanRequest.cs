using System.ComponentModel.DataAnnotations;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Dtos;

namespace ZHRPlanner.Api.Dtos.WorkPlans;

public record UpdateWorkPlanRequest(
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
        return ScheduleRules.EndAfterStart(StartDate, EndDate);
    }
}
