using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Domain.Rules;

namespace ZHRPlanner.Api.Tests;

public class ScheduleOrderTests
{
    private static readonly DateOnly Monday = new(2027, 7, 5);

    private static Activity Make(int id, DateOnly date, ScheduleBlock block, int order) =>
        new() { Id = id, Name = $"a{id}", StartDate = date, StartBlock = block, EndDate = date, EndBlock = block, Order = order };

    [Fact]
    public void Sort_UsesBlockOrderOfTheDay_NotLetters()
    {
        var activities = new[]
        {
            Make(1, Monday, ScheduleBlock.Evening, 0),
            Make(2, Monday, ScheduleBlock.First, 0),
            Make(3, Monday, ScheduleBlock.Second, 0),
        };

        var sorted = ScheduleOrder.Sort(activities).Select(a => a.Id);

        Assert.Equal(new[] { 2, 3, 1 }, sorted);
    }

    [Fact]
    public void Sort_UsesDayThenOrderThenId()
    {
        var activities = new[]
        {
            Make(1, Monday.AddDays(1), ScheduleBlock.First, 0),
            Make(2, Monday, ScheduleBlock.First, 1),
            Make(3, Monday, ScheduleBlock.First, 0),
            Make(4, Monday, ScheduleBlock.First, 1),
        };

        var sorted = ScheduleOrder.Sort(activities).Select(a => a.Id);

        Assert.Equal(new[] { 3, 2, 4, 1 }, sorted);
    }
}
