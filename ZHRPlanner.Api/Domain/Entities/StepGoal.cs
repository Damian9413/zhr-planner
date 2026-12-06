namespace ZHRPlanner.Api.Domain.Entities;

// a goal linked to one point of an activity, it counts for coverage like a goal of the whole activity
public class StepGoal
{
    public int ActivityStepId { get; set; }
    public ActivityStep ActivityStep { get; set; } = null!;

    public int GoalId { get; set; }
    public Goal Goal { get; set; } = null!;

    public int Weight { get; set; }
}
