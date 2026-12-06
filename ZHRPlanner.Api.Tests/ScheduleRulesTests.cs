using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Domain.Rules;

namespace ZHRPlanner.Api.Tests;

public class ScheduleRulesTests
{
    private static readonly DateOnly Tuesday = new(2027, 7, 6);
    private static readonly DateOnly Wednesday = new(2027, 7, 7);

    [Fact]
    public void ActivityRange_SameCellWithHours_ChecksHours()
    {
        var cell = new ScheduleCell(Tuesday, ScheduleBlock.First);

        var ok = ScheduleRules.ActivityRange(cell, cell, new TimeOnly(9, 0), new TimeOnly(10, 0)).ToList();
        var reversed = ScheduleRules.ActivityRange(cell, cell, new TimeOnly(10, 0), new TimeOnly(9, 0)).ToList();

        Assert.Empty(ok);
        Assert.Equal(new[] { "StartTime", "EndTime" }, reversed.Single().MemberNames);
    }

    [Fact]
    public void ActivityRange_EndDayBefore_ReturnsEndFields()
    {
        var start = new ScheduleCell(Wednesday, ScheduleBlock.First);
        var end = new ScheduleCell(Tuesday, ScheduleBlock.Evening);

        var result = ScheduleRules.ActivityRange(start, end, null, null).Single();

        Assert.Equal(new[] { "EndDate", "EndBlock" }, result.MemberNames);
    }

    [Fact]
    public void ActivityRange_SameDayEarlierBlock_ReturnsEndFields()
    {
        var start = new ScheduleCell(Tuesday, ScheduleBlock.Second);
        var end = new ScheduleCell(Tuesday, ScheduleBlock.First);

        var result = ScheduleRules.ActivityRange(start, end, null, null).Single();

        Assert.Equal(new[] { "EndDate", "EndBlock" }, result.MemberNames);
    }

    [Fact]
    public void ActivityRange_SeveralDays_IgnoresHours()
    {
        var start = new ScheduleCell(Tuesday, ScheduleBlock.Second);
        var end = new ScheduleCell(Wednesday, ScheduleBlock.First);

        Assert.Empty(ScheduleRules.ActivityRange(start, end, new TimeOnly(15, 0), new TimeOnly(9, 0)));
    }

    [Fact]
    public void ActivityRange_OneHourMissing_ReturnsNoError()
    {
        var cell = new ScheduleCell(Tuesday, ScheduleBlock.Evening);

        Assert.Empty(ScheduleRules.ActivityRange(cell, cell, new TimeOnly(20, 0), null));
        Assert.Empty(ScheduleRules.ActivityRange(cell, cell, null, new TimeOnly(21, 0)));
    }

    [Fact]
    public void InsideTrip_ChecksBothEnds()
    {
        Assert.True(ScheduleRules.InsideTrip(Tuesday, Tuesday, Wednesday));
        Assert.True(ScheduleRules.InsideTrip(Wednesday, Tuesday, Wednesday));
        Assert.False(ScheduleRules.InsideTrip(Tuesday.AddDays(-1), Tuesday, Wednesday));
        Assert.False(ScheduleRules.InsideTrip(Wednesday.AddDays(1), Tuesday, Wednesday));
    }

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
