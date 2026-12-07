using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Domain.Snapshots;
using ZHRPlanner.Api.Dtos.WorkPlanVersions;

namespace ZHRPlanner.Api.Services;

// caretaker of the memento: it keeps and returns versions, it never changes or deletes them
public class WorkPlanSnapshotService
{
    private readonly AppDbContext _context;

    public WorkPlanSnapshotService(AppDbContext context)
    {
        _context = context;
    }

    // adds the next version to the context, the status change saves it in the same SaveChanges
    public async Task<WorkPlanSnapshot?> RecordAsync(int workPlanId, int userId)
    {
        var plan = await LoadPlanAsync(workPlanId);
        if (plan is null)
            return null;

        var last = await _context.WorkPlanSnapshots
            .Where(s => s.WorkPlanId == workPlanId)
            .MaxAsync(s => (int?)s.Version) ?? 0;

        var snapshot = new WorkPlanSnapshot
        {
            WorkPlanId = workPlanId,
            Version = last + 1,
            CreatedAt = DateTime.UtcNow,
            CreatedByUserId = userId,
            Content = WorkPlanSnapshotJson.Serialize(plan.CreateSnapshot())
        };
        _context.WorkPlanSnapshots.Add(snapshot);
        return snapshot;
    }

    // newest version first, without the content
    public Task<List<WorkPlanVersionResponse>> ListAsync(int workPlanId)
    {
        return _context.WorkPlanSnapshots
            .Where(s => s.WorkPlanId == workPlanId)
            .OrderByDescending(s => s.Version)
            .Select(s => new WorkPlanVersionResponse(s.Version, s.CreatedAt, s.CreatedByUserId, s.CreatedByUser.DisplayName))
            .ToListAsync();
    }

    public async Task<WorkPlanVersionContentResponse?> GetAsync(int workPlanId, int version)
    {
        var snapshot = await _context.WorkPlanSnapshots
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.WorkPlanId == workPlanId && s.Version == version);

        return snapshot is null
            ? null
            : new WorkPlanVersionContentResponse(snapshot.Version, snapshot.CreatedAt, WorkPlanSnapshotJson.Deserialize(snapshot.Content));
    }

    // the plan as it is now, made the same way as a version but not saved, so it can be compared
    public async Task<WorkPlanVersionContentResponse?> CurrentAsync(int workPlanId)
    {
        var plan = await LoadPlanAsync(workPlanId);
        return plan is null ? null : new WorkPlanVersionContentResponse(null, null, plan.CreateSnapshot());
    }

    // files are left out, a version keeps only links
    private Task<WorkPlan?> LoadPlanAsync(int workPlanId)
    {
        return _context.WorkPlans
            .AsSplitQuery()
            .Include(wp => wp.Goals)
            .Include(wp => wp.Activities).ThenInclude(a => a.ActivityGoals)
            .Include(wp => wp.Activities).ThenInclude(a => a.Steps).ThenInclude(s => s.Goals)
            .Include(wp => wp.Patrols)
            .Include(wp => wp.Staff)
            .Include(wp => wp.Materials.Where(m => m.Kind == MaterialKind.Link))
            .FirstOrDefaultAsync(wp => wp.Id == workPlanId);
    }
}
