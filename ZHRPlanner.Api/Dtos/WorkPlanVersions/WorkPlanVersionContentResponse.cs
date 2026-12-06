using ZHRPlanner.Api.Domain.Snapshots;

namespace ZHRPlanner.Api.Dtos.WorkPlanVersions;

// version and date are empty for the current plan, which is not saved as a version
public record WorkPlanVersionContentResponse(int? Version, DateTime? CreatedAt, WorkPlanSnapshotContent Content);
