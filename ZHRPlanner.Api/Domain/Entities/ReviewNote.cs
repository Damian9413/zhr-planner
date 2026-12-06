using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Domain.Entities;

public class ReviewNote
{
    public int Id { get; set; }
    public int WorkPlanId { get; set; }
    public WorkPlan WorkPlan { get; set; } = null!;
    public int? ActivityId { get; set; }
    public Activity? Activity { get; set; }
    public string? ActivityName { get; set; }
    // cell of the note, both empty means the whole plan
    public DateOnly? Date { get; set; }
    public ScheduleBlock? Block { get; set; }
    public bool IsRoundComment { get; set; }
    public string? Text { get; set; }
    public int? RoundNumber { get; set; }
    // the version komenda was reading, empty for notes older than versions
    public int? WorkPlanSnapshotId { get; set; }
    public WorkPlanSnapshot? WorkPlanSnapshot { get; set; }
    public int CreatedByUserId { get; set; }
    public User CreatedByUser { get; set; } = null!;
    public DateTime CreatedAt { get; set; }
    public bool IsAddressed { get; set; }
    public string? AddressedNote { get; set; }
    public DateTime? AddressedAt { get; set; }
}
