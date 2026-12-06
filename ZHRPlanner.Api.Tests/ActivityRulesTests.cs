using ZHRPlanner.Api.Domain.Rules;

namespace ZHRPlanner.Api.Tests;

public class ActivityRulesTests
{
    [Theory]
    [InlineData(3, null, true)]
    [InlineData(null, "Guest", true)]
    [InlineData(3, "Guest", true)]
    [InlineData(null, null, false)]
    [InlineData(null, "  ", false)]
    public void HasResponsible_StaffOrName_ReturnsExpected(int? staffId, string? person, bool expected)
    {
        Assert.Equal(expected, ActivityRules.HasResponsible(staffId, person));
    }

    [Fact]
    public void HasUniqueGoals_StopsTheSameGoalTwice()
    {
        Assert.True(ActivityRules.HasUniqueGoals([1, 2, 3]));
        Assert.True(ActivityRules.HasUniqueGoals([]));
        Assert.False(ActivityRules.HasUniqueGoals([1, 2, 1]));
    }
}
