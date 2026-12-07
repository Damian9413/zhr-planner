using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Domain.Entities;

// one person learns that a plan moved to a new status, the ui builds the text
public class Notification
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public int WorkPlanId { get; set; }
    public WorkPlan WorkPlan { get; set; } = null!;
    public WorkPlanStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }
    // empty until the person opens it, it is never deleted
    public DateTime? ReadAt { get; set; }
}
