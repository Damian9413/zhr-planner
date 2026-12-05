namespace ZHRPlanner.Api.Domain.Entities;

public class Troop
{
    public int Id { get; set; }
    public string ShortName { get; set; } = string.Empty;
    public string? FullName { get; set; }

    public int HufiecId { get; set; }
    public Hufiec Hufiec { get; set; } = null!;

    public ICollection<WorkPlan> WorkPlans { get; set; } = new List<WorkPlan>();
}