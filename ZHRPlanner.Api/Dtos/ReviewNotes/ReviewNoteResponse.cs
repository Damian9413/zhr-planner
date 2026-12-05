namespace ZHRPlanner.Api.Dtos.ReviewNotes;

public record ReviewNoteResponse(
    int Id,
    int? RoundNumber,
    int? ActivityId,
    string? ActivityName,
    string? Text,
    int CreatedByUserId,
    DateTime CreatedAt,
    bool IsAddressed,
    string? AddressedNote,
    DateTime? AddressedAt
);
