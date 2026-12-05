using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Tests;

public class GoalCoverageCalculatorTests
{
    [Theory]
    [InlineData(0, 0)]
    [InlineData(5, 50)]
    [InlineData(10, 100)]
    [InlineData(15, 100)]
    public void Percent_WeightSum_ReturnsCappedPercent(int weightSum, int expectedPercent)
    {
        Assert.Equal(expectedPercent, GoalCoverageCalculator.Percent(weightSum));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(9)]
    public void IsCovered_BelowTen_ReturnsFalse(int weightSum)
    {
        Assert.False(GoalCoverageCalculator.IsCovered(weightSum));
    }

    [Theory]
    [InlineData(10)]
    [InlineData(15)]
    public void IsCovered_AtOrAboveTen_ReturnsTrue(int weightSum)
    {
        Assert.True(GoalCoverageCalculator.IsCovered(weightSum));
    }
}
