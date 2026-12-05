using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.ReviewNotes;

public record AddressReviewNoteRequest([MaxLength(500)] string? AddressedNote);
