namespace ZHRPlanner.Api.Dtos.ReviewNotes;

public record ReviewRoundResponse(
    int? RoundNumber,
    List<ReviewNoteResponse> Notes
);
