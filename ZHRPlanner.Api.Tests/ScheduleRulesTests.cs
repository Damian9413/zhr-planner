using ZHRPlanner.Api.Domain.Rules;

namespace ZHRPlanner.Api.Tests;

public class ScheduleRulesTests
{
    [Fact]
    public void EndAfterStart_LaterEnd_ReturnsNoError()
    {
        DateOnly? startDate = new DateOnly(2027, 1, 20);
        DateOnly? endDate = new DateOnly(2027, 1, 21);
        TimeOnly? startTime = new TimeOnly(10, 0);
        TimeOnly? endTime = new TimeOnly(12, 0);

        Assert.Empty(ScheduleRules.EndAfterStart(startDate, endDate, "StartDate", "EndDate"));
        Assert.Empty(ScheduleRules.EndAfterStart(startTime, endTime, "StartTime", "EndTime"));
    }

    [Fact]
    public void EndAfterStart_EndNotLater_ReturnsFieldNames()
    {
        DateOnly? sameDay = new DateOnly(2027, 1, 21);
        TimeOnly? laterStart = new TimeOnly(12, 0);
        TimeOnly? earlierEnd = new TimeOnly(10, 0);

        var dates = ScheduleRules.EndAfterStart(sameDay, sameDay, "StartDate", "EndDate").ToList();
        var times = ScheduleRules.EndAfterStart(laterStart, earlierEnd, "StartTime", "EndTime").ToList();

        Assert.Equal("StartDate must be earlier than EndDate.", dates.Single().ErrorMessage);
        Assert.Equal(new[] { "StartDate", "EndDate" }, dates.Single().MemberNames);
        Assert.Equal("StartTime must be earlier than EndTime.", times.Single().ErrorMessage);
        Assert.Equal(new[] { "StartTime", "EndTime" }, times.Single().MemberNames);
    }

    [Fact]
    public void EndAfterStart_MissingValue_ReturnsNoError()
    {
        DateOnly? noDate = null;
        DateOnly? endDate = new DateOnly(2027, 1, 21);
        TimeOnly? startTime = new TimeOnly(10, 0);
        TimeOnly? noTime = null;

        Assert.Empty(ScheduleRules.EndAfterStart(noDate, endDate, "StartDate", "EndDate"));
        Assert.Empty(ScheduleRules.EndAfterStart(startTime, noTime, "StartTime", "EndTime"));
    }
}
