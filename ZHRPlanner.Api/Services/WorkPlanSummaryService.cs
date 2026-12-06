using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Dtos.WorkPlans;
using ZHRPlanner.Api.Mappings;

namespace ZHRPlanner.Api.Services;

public class WorkPlanSummaryService
{
    private readonly AppDbContext _context;

    public WorkPlanSummaryService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<WorkPlanSummaryResponse?> GetAsync(int workPlanId)
    {
        var plan = await _context.WorkPlans
            .Where(wp => wp.Id == workPlanId)
            .Select(wp => new
            {
                wp.Id,
                wp.Name,
                wp.Status,
                wp.TripType,
                wp.StartDate,
                wp.EndDate
            })
            .FirstOrDefaultAsync();

        if (plan is null)
            return null;

        var totalMembers = await _context.Patrols
            .Where(p => p.WorkPlanId == workPlanId)
            .SumAsync(p => (int?)p.MemberCount) ?? 0;

        var patrolCount = await _context.Patrols
            .CountAsync(p => p.WorkPlanId == workPlanId);

        var patrols = await _context.Patrols
            .Where(p => p.WorkPlanId == workPlanId)
            .OrderBy(p => p.Name)
            .ToListAsync();

        var goalCount = await _context.Goals
            .CountAsync(g => g.WorkPlanId == workPlanId);

        var activityCount = await _context.Activities
            .CountAsync(a => a.WorkPlanId == workPlanId);

        // covered goals use the same threshold as the coverage report
        var coveredGoalCount = await _context.Goals.CountAsync(g =>
            g.WorkPlanId == workPlanId &&
            (g.ActivityGoals.Sum(link => (int?)link.Weight) ?? 0) + (g.StepGoals.Sum(link => (int?)link.Weight) ?? 0) >= GoalCoverageCalculator.CoveredFrom);

        var coveredGoalPercent = goalCount == 0
            ? 0
            : coveredGoalCount * 100 / goalCount;

        return new WorkPlanSummaryResponse(
            plan.Id,
            plan.Name,
            plan.Status,
            plan.TripType,
            plan.StartDate,
            plan.EndDate,
            totalMembers,
            patrolCount,
            patrols.Select(p => p.ToResponse()).ToList(),
            goalCount,
            activityCount,
            coveredGoalCount,
            coveredGoalPercent
        );
    }
}
