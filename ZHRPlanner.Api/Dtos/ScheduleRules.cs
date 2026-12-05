using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos;

public static class ScheduleRules
{
    public static IEnumerable<ValidationResult> EndAfterStart(DateOnly? start, DateOnly? end)
    {
        if (start >= end)
        {
            yield return new ValidationResult(
                "StartDate must be earlier than EndDate.",
                new[] { "StartDate", "EndDate" }
            );
        }
    }

    public static IEnumerable<ValidationResult> EndAfterStart(TimeOnly? start, TimeOnly? end)
    {
        if (start >= end)
        {
            yield return new ValidationResult(
                "StartTime must be earlier than EndTime.",
                new[] { "StartTime", "EndTime" }
            );
        }
    }
}
