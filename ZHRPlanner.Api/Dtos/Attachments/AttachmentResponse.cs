namespace ZHRPlanner.Api.Dtos.Attachments;

public record AttachmentResponse(int Id, string FileName, int SizeBytes, DateTime UploadedAt, int ActivityId);
