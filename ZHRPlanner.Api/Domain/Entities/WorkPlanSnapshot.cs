namespace ZHRPlanner.Api.Domain.Entities;

// a frozen copy of the plan made on every send to komenda, it is never changed or deleted
public class WorkPlanSnapshot
{
    public int Id { get; set; }
    public int WorkPlanId { get; set; }
    public WorkPlan WorkPlan { get; set; } = null!;
    // 1, 2, 3... per plan, it counts sends and is not the review round
    public int Version { get; set; }
    public DateTime CreatedAt { get; set; }
    public int CreatedByUserId { get; set; }
    public User CreatedByUser { get; set; } = null!;
    // WorkPlanSnapshotContent as json
    public string Content { get; set; } = string.Empty;
}
