using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

// every send to komenda keeps a new version of the plan
public class SnapshotOnSubmitObserver : IWorkPlanStatusObserver
{
    private readonly WorkPlanSnapshotService _snapshots;

    public SnapshotOnSubmitObserver(WorkPlanSnapshotService snapshots)
    {
        _snapshots = snapshots;
    }

    public async Task OnStatusChangedAsync(WorkPlanStatusChanged change)
    {
        if (change.To == WorkPlanStatus.Submitted)
            await _snapshots.RecordAsync(change.WorkPlanId, change.ChangedByUserId);
    }
}
