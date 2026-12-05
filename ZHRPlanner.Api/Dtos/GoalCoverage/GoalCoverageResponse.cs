using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Dtos.GoalCoverage;

public record GoalCoverageResponse(
    int GoalId,
    string Name,
    GoalCategory Category,
    int WeightSum,
    int Percent,
    bool IsCovered
);
