using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Domain.Entities;

// a note, a link or a file of the plan, only the fields of its kind are filled
public class PlanMaterial
{
    public int Id { get; set; }
    public MaterialKind Kind { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Text { get; set; }
    public string? Url { get; set; }

    public string? FileName { get; set; }
    public string? ContentType { get; set; }
    public int? SizeBytes { get; set; }
    public byte[]? Content { get; set; }

    public DateTime CreatedAt { get; set; }

    public int WorkPlanId { get; set; }
    public WorkPlan WorkPlan { get; set; } = null!;
}
