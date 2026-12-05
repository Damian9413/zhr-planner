using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Dtos.ActivityGoals;

namespace ZHRPlanner.Api.Mappings;

public static class ActivityGoalMappings
{
    // map entity to response
    public static ActivityGoalResponse ToResponse(this ActivityGoal link)
    {
        return new ActivityGoalResponse(
            link.ActivityId,
            link.GoalId,
            link.Weight
        );
    }
}
