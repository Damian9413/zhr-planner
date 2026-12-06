using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Dtos.GoalCoverage;

namespace ZHRPlanner.Api.Services;

public class GoalCoverageService
{
    private readonly AppDbContext _context;

    public GoalCoverageService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<GoalCoverageResponse>?> GetForPlanAsync(int workPlanId)
    {
        var planExists = await _context.WorkPlans.AnyAsync(wp => wp.Id == workPlanId);
        if (!planExists)
            return null;

        // coverage is calculated on read, goals of whole activities and of single points both count
        var rows = await _context.Goals
            .Where(g => g.WorkPlanId == workPlanId)
            .Select(g => new
            {
                g.Id,
                g.Name,
                g.Category,
                WeightSum = (g.ActivityGoals.Sum(link => (int?)link.Weight) ?? 0) + (g.StepGoals.Sum(link => (int?)link.Weight) ?? 0)
            })
            .ToListAsync();

        return rows.Select(row => new GoalCoverageResponse(
            row.Id,
            row.Name,
            row.Category,
            row.WeightSum,
            GoalCoverageCalculator.Percent(row.WeightSum),
            GoalCoverageCalculator.IsCovered(row.WeightSum)
        )).ToList();
    }
}
