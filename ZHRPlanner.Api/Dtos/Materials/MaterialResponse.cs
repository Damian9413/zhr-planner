using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Dtos.Materials;

public record MaterialResponse(
    int Id,
    MaterialKind Kind,
    string Title,
    string? Text,
    string? Url,
    string? FileName,
    string? ContentType,
    int? SizeBytes,
    DateTime CreatedAt,
    int WorkPlanId);
