using ZHRPlanner.Api.Domain.Entities;

namespace ZHRPlanner.Api.Services;

public enum ReviewNoteAddressStatus
{
    Saved,
    Missing,
    AlreadyAddressed,
    RoundComment
}

public record ReviewNoteAddressResult(ReviewNoteAddressStatus Status, ReviewNote? Note);
