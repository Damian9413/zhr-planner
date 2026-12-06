namespace ZHRPlanner.Api.Domain.Entities;

// a to do item for one staff member, it can point at one activity
public class StaffTask
{
    public int Id { get; set; }
    public string Text { get; set; } = string.Empty;
    public bool IsDone { get; set; }
    public DateTime CreatedAt { get; set; }

    public int StaffMemberId { get; set; }
    public StaffMember StaffMember { get; set; } = null!;

    public int? ActivityId { get; set; }
    public Activity? Activity { get; set; }

    public int WorkPlanId { get; set; }
    public WorkPlan WorkPlan { get; set; } = null!;
}
