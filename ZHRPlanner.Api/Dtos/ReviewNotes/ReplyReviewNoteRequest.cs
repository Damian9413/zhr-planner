using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.ReviewNotes;

public record ReplyReviewNoteRequest([MaxLength(500)] string? Reply);
