using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Dtos.ReviewNotes;

public record ReviewNoteResponse(
    int Id,
    int? RoundNumber,
    int? SnapshotVersion,
    int? ActivityId,
    string? ActivityName,
    DateOnly? Date,
    ScheduleBlock? Block,
    bool IsRoundComment,
    string? Text,
    int CreatedByUserId,
    DateTime CreatedAt,
    bool IsAddressed,
    string? AddressedNote,
    DateTime? AddressedAt
);
