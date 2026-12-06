namespace ZHRPlanner.Api.Domain.Entities;

public class Patrol
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int MemberCount { get; set; }

    // a first name or a nickname only, never a full name (D60)
    public string? LeaderName { get; set; }
    public string? Notes { get; set; }

    public int WorkPlanId { get; set; }
    public WorkPlan WorkPlan { get; set; } = null!;
}
