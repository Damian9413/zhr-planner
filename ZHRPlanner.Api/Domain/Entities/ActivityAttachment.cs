namespace ZHRPlanner.Api.Domain.Entities;

// a pdf file kept in the database next to its activity
public class ActivityAttachment
{
    public int Id { get; set; }
    public string FileName { get; set; } = string.Empty;
    public int SizeBytes { get; set; }
    public byte[] Content { get; set; } = [];
    public DateTime UploadedAt { get; set; }

    public int ActivityId { get; set; }
    public Activity Activity { get; set; } = null!;
}
