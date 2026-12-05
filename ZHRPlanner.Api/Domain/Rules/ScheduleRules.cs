using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Domain.Rules;

public static class ScheduleRules
{
    // end must be later than start
    public static IEnumerable<ValidationResult> EndAfterStart<T>(
        T? start,
        T? end,
        string startName,
        string endName) where T : struct, IComparable<T>
    {
        if (start is null || end is null || start.Value.CompareTo(end.Value) < 0)
            yield break;

        yield return new ValidationResult(
            $"{startName} must be earlier than {endName}.",
            new[] { startName, endName }
        );
    }
}
