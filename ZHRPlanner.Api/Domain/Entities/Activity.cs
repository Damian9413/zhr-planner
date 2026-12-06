using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Domain.Entities;

public class Activity
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateOnly StartDate { get; set; }
    public ScheduleBlock StartBlock { get; set; }
    public DateOnly EndDate { get; set; }
    public ScheduleBlock EndBlock { get; set; }
    // position inside the start cell
    public int Order { get; set; }
    public TimeOnly? StartTime { get; set; }
    public TimeOnly? EndTime { get; set; }
    public string? Location { get; set; }
    public string? NeededItems { get; set; }
    public int HelperCount { get; set; }
    // free text for someone outside the staff list
    public string? ResponsiblePerson { get; set; }
    public int? ResponsibleStaffId { get; set; }
    public StaffMember? ResponsibleStaff { get; set; }
    public string? SafetyNotes { get; set; }
    
    public int WorkPlanId { get; set; }
    public WorkPlan WorkPlan { get; set; } = null!;
    
    public ICollection<ActivityGoal> ActivityGoals { get; set; } = new List<ActivityGoal>();
    public ICollection<ActivityStep> Steps { get; set; } = new List<ActivityStep>();
}
