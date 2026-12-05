using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Domain.Rules;

public static class ScheduleRules
{
    public static IEnumerable<ValidationResult> EndAfterStart(
        DateOnly? start,
        DateOnly? end,
        string startName,
        string endName)
    {
        if (start >= end)
        {
            yield return new ValidationResult(
                "StartDate must be earlier than EndDate.",
                new[] { startName, endName }
            );
        }
    }

    public static IEnumerable<ValidationResult> EndAfterStart(
        TimeOnly? start,
        TimeOnly? end,
        string startName,
        string endName)
    {
        if (start >= end)
        {
            yield return new ValidationResult(
                "StartTime must be earlier than EndTime.",
                new[] { startName, endName }
            );
        }
    }
}
