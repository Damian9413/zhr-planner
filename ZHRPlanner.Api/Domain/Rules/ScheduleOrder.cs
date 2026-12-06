using ZHRPlanner.Api.Domain.Entities;

namespace ZHRPlanner.Api.Domain.Rules;

public static class ScheduleOrder
{
    // blocks are text in the database so sql would sort them by letters
    public static List<Activity> Sort(IEnumerable<Activity> activities)
    {
        return activities
            .OrderBy(a => new ScheduleCell(a.StartDate, a.StartBlock))
            .ThenBy(a => a.Order)
            .ThenBy(a => a.Id)
            .ToList();
    }
}
