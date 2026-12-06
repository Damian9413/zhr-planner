namespace ZHRPlanner.Api.Domain.Entities;

// one point of the activity description with its own person
public class ActivityStep
{
    public int Id { get; set; }
    public int Order { get; set; }
    public string Text { get; set; } = string.Empty;

    public int? ResponsibleStaffId { get; set; }
    public StaffMember? ResponsibleStaff { get; set; }

    public ICollection<StepGoal> Goals { get; set; } = new List<StepGoal>();

    public int ActivityId { get; set; }
    public Activity Activity { get; set; } = null!;
}
