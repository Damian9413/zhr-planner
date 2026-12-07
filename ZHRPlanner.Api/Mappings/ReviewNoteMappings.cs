using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Dtos.ReviewNotes;

namespace ZHRPlanner.Api.Mappings;

public static class ReviewNoteMappings
{
    // map entity to response
    public static ReviewNoteResponse ToResponse(this ReviewNote note)
    {
        return new ReviewNoteResponse(
            note.Id,
            note.RoundNumber,
            note.WorkPlanSnapshot?.Version,
            note.ActivityId,
            note.ActivityName,
            note.Date,
            note.Block,
            note.IsRoundComment,
            note.Text,
            note.CreatedByUserId,
            note.CreatedAt,
            note.IsAddressed,
            note.AddressedNote,
            note.AddressedAt
        );
    }
}
