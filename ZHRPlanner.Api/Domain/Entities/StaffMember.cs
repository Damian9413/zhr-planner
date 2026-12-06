using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Domain.Entities;

// an adult on the trip staff, not a scout and not a login account
public class StaffMember
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public StaffRole Role { get; set; }
    public StaffColor Color { get; set; }

    public int WorkPlanId { get; set; }
    public WorkPlan WorkPlan { get; set; } = null!;
}
