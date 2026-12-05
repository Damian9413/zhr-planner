using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;

namespace ZHRPlanner.Api.Services;

public class ActivityGoalLinkService
{
    private readonly AppDbContext _context;

    public ActivityGoalLinkService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<ActivityGoalLinkResult> LinkAsync(int workPlanId, int activityId, int goalId, int weight)
    {
        var activityOnPlan = await _context.Activities
            .AnyAsync(a => a.Id == activityId && a.WorkPlanId == workPlanId);
        if (!activityOnPlan)
            return new ActivityGoalLinkResult(ActivityGoalLinkStatus.ActivityMissing, null);

        // activity and goal must share one plan
        var goalOnPlan = await _context.Goals
            .AnyAsync(g => g.Id == goalId && g.WorkPlanId == workPlanId);
        if (!goalOnPlan)
            return new ActivityGoalLinkResult(ActivityGoalLinkStatus.GoalMissing, null);

        // same pair cannot be linked twice
        var alreadyLinked = await _context.ActivityGoals
            .AnyAsync(link => link.ActivityId == activityId && link.GoalId == goalId);
        if (alreadyLinked)
            return new ActivityGoalLinkResult(ActivityGoalLinkStatus.AlreadyLinked, null);

        var link = new ActivityGoal
        {
            ActivityId = activityId,
            GoalId = goalId,
            Weight = weight
        };

        _context.ActivityGoals.Add(link);
        await _context.SaveChangesAsync();

        return new ActivityGoalLinkResult(ActivityGoalLinkStatus.Created, link);
    }
}
