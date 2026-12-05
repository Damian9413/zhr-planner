namespace ZHRPlanner.Api.Services;

public static class GoalCoverageCalculator
{
    public const int CoveredFrom = 10;

    // goal is covered from sum 10
    public static int Percent(int weightSum)
    {
        if (weightSum < 0)
            weightSum = 0;

        var percent = weightSum * 100 / CoveredFrom;
        if (percent > 100)
            return 100;

        return percent;
    }

    public static bool IsCovered(int weightSum)
    {
        return weightSum >= CoveredFrom;
    }
}
