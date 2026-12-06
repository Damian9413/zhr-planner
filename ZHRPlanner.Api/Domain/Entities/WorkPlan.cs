using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Domain.Snapshots;

namespace ZHRPlanner.Api.Domain.Entities;

public class WorkPlan
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public TripType TripType { get; set; }
    public WorkPlanStatus Status { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string? Location { get; set; }
    public string? DailySchedule { get; set; }
    // troop needs before this trip
    public string? Characteristics { get; set; }

    public int TroopId { get; set; }
    public Troop Troop { get; set; } = null!;
    
    public ICollection<Goal> Goals { get; set; } = new List<Goal>();
    public ICollection<Activity> Activities { get; set; } = new List<Activity>();
    public ICollection<Patrol> Patrols { get; set; } = new List<Patrol>();
    public ICollection<StaffMember> Staff { get; set; } = new List<StaffMember>();
    public ICollection<PlanMaterial> Materials { get; set; } = new List<PlanMaterial>();

    // originator of the memento: goals, activities with goals and points, patrols, staff and links must be loaded
    public WorkPlanSnapshotContent CreateSnapshot()
    {
        var staffNames = Staff.ToDictionary(s => s.Id, s => s.Name);
        string? StaffName(int? id) => id is not null && staffNames.TryGetValue(id.Value, out var name) ? name : null;

        return new WorkPlanSnapshotContent
        {
            Name = Name,
            TripType = TripType,
            StartDate = StartDate,
            EndDate = EndDate,
            Location = Location,
            DailySchedule = DailySchedule,
            Characteristics = Characteristics,
            Goals = Goals
                .OrderBy(g => g.Id)
                .Select(g => new GoalSnapshot { Id = g.Id, Category = g.Category, Name = g.Name, Description = g.Description })
                .ToList(),
            // the same order as the schedule: day, then block First, Second, Evening, then place in the cell
            Activities = Activities
                .OrderBy(a => a.StartDate)
                .ThenBy(a => a.StartBlock)
                .ThenBy(a => a.Order)
                .ThenBy(a => a.Id)
                .Select(a => new ActivitySnapshot
                {
                    Id = a.Id,
                    Name = a.Name,
                    Description = a.Description,
                    StartDate = a.StartDate,
                    StartBlock = a.StartBlock,
                    EndDate = a.EndDate,
                    EndBlock = a.EndBlock,
                    Order = a.Order,
                    StartTime = a.StartTime,
                    EndTime = a.EndTime,
                    Location = a.Location,
                    NeededItems = a.NeededItems,
                    HelperCount = a.HelperCount,
                    ResponsiblePerson = a.ResponsiblePerson,
                    ResponsibleStaffName = StaffName(a.ResponsibleStaffId),
                    SafetyNotes = a.SafetyNotes,
                    Goals = a.ActivityGoals
                        .OrderBy(g => g.GoalId)
                        .Select(g => new GoalWeightSnapshot { GoalId = g.GoalId, Weight = g.Weight })
                        .ToList(),
                    Steps = a.Steps
                        .OrderBy(s => s.Order)
                        .ThenBy(s => s.Id)
                        .Select(s => new StepSnapshot
                        {
                            Order = s.Order,
                            Text = s.Text,
                            ResponsibleStaffName = StaffName(s.ResponsibleStaffId),
                            Goals = s.Goals
                                .OrderBy(g => g.GoalId)
                                .Select(g => new GoalWeightSnapshot { GoalId = g.GoalId, Weight = g.Weight })
                                .ToList()
                        })
                        .ToList()
                })
                .ToList(),
            // the patrol leader is a scout and a version is kept forever, so the name stays out (D60)
            Patrols = Patrols
                .OrderBy(p => p.Name, StringComparer.Ordinal)
                .Select(p => new PatrolSnapshot { Name = p.Name, MemberCount = p.MemberCount, Notes = p.Notes })
                .ToList(),
            Staff = Staff
                .OrderBy(s => s.Name, StringComparer.Ordinal)
                .Select(s => new StaffSnapshot { Name = s.Name, Role = s.Role })
                .ToList(),
            Links = Materials
                .Where(m => m.Kind == MaterialKind.Link && m.Url is not null)
                .OrderBy(m => m.Id)
                .Select(m => new LinkSnapshot { Title = m.Title, Url = m.Url! })
                .ToList()
        };
    }
}
