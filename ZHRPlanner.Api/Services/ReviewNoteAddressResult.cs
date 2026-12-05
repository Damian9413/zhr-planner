using ZHRPlanner.Api.Domain.Entities;

namespace ZHRPlanner.Api.Services;

public enum ReviewNoteAddressStatus
{
    Addressed,
    Missing,
    AlreadyAddressed
}

public record ReviewNoteAddressResult(ReviewNoteAddressStatus Status, ReviewNote? Note);
