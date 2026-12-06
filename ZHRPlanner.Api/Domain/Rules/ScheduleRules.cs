using System.ComponentModel.DataAnnotations;
using ZHRPlanner.Api.Domain.Entities;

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

    // end cell cannot be before the start cell
    public static IEnumerable<ValidationResult> ActivityRange(
        ScheduleCell start,
        ScheduleCell end,
        TimeOnly? startTime,
        TimeOnly? endTime)
    {
        var order = end.CompareTo(start);
        if (order < 0)
        {
            yield return new ValidationResult(
                "End date and block must not be before the start.",
                new[] { nameof(Activity.EndDate), nameof(Activity.EndBlock) }
            );
            yield break;
        }

        // hours are compared only inside one cell
        if (order > 0)
            yield break;

        foreach (var result in EndAfterStart(startTime, endTime, nameof(Activity.StartTime), nameof(Activity.EndTime)))
            yield return result;
    }

    // date must fall inside the trip
    public static bool InsideTrip(DateOnly date, DateOnly tripStart, DateOnly tripEnd)
    {
        return date >= tripStart && date <= tripEnd;
    }
}
