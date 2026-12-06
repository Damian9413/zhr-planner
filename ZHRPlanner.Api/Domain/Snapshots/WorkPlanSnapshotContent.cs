using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Domain.Snapshots;

// memento: what komenda got when the plan was sent, nothing here can change after it is made
public sealed record WorkPlanSnapshotContent
{
    // grows when the shape changes, so an old version can still be read
    public const int CurrentSchemaVersion = 1;

    public int SchemaVersion { get; init; } = CurrentSchemaVersion;
    public string Name { get; init; } = string.Empty;
    public TripType TripType { get; init; }
    public DateOnly StartDate { get; init; }
    public DateOnly EndDate { get; init; }
    public string? Location { get; init; }
    public string? DailySchedule { get; init; }
    public string? Characteristics { get; init; }
    public IReadOnlyList<GoalSnapshot> Goals { get; init; } = [];
    public IReadOnlyList<ActivitySnapshot> Activities { get; init; } = [];
    public IReadOnlyList<PatrolSnapshot> Patrols { get; init; } = [];
    public IReadOnlyList<StaffSnapshot> Staff { get; init; } = [];
    public IReadOnlyList<LinkSnapshot> Links { get; init; } = [];
}

public sealed record GoalSnapshot
{
    public int Id { get; init; }
    public GoalCategory Category { get; init; }
    public string Name { get; init; } = string.Empty;
    public string? Description { get; init; }
}

public sealed record ActivitySnapshot
{
    public int Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string? Description { get; init; }
    public DateOnly StartDate { get; init; }
    public ScheduleBlock StartBlock { get; init; }
    public DateOnly EndDate { get; init; }
    public ScheduleBlock EndBlock { get; init; }
    public int Order { get; init; }
    // hours are kept only when the leader wrote them
    public TimeOnly? StartTime { get; init; }
    public TimeOnly? EndTime { get; init; }
    public string? Location { get; init; }
    public string? NeededItems { get; init; }
    public int HelperCount { get; init; }
    public string? ResponsiblePerson { get; init; }
    public string? ResponsibleStaffName { get; init; }
    public string? SafetyNotes { get; init; }
    public IReadOnlyList<GoalWeightSnapshot> Goals { get; init; } = [];
    public IReadOnlyList<StepSnapshot> Steps { get; init; } = [];
}

public sealed record StepSnapshot
{
    public int Order { get; init; }
    public string Text { get; init; } = string.Empty;
    public string? ResponsibleStaffName { get; init; }
    public IReadOnlyList<GoalWeightSnapshot> Goals { get; init; } = [];
}

public sealed record GoalWeightSnapshot
{
    public int GoalId { get; init; }
    public int Weight { get; init; }
}

public sealed record PatrolSnapshot
{
    public string Name { get; init; } = string.Empty;
    public int MemberCount { get; init; }
    public string? Notes { get; init; }
}

public sealed record StaffSnapshot
{
    public string Name { get; init; } = string.Empty;
    public StaffRole Role { get; init; }
}

public sealed record LinkSnapshot
{
    public string Title { get; init; } = string.Empty;
    public string Url { get; init; } = string.Empty;
}
