using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.ReviewNotes;

public record CreateReviewNoteRequest([Required, MaxLength(1000)] string Text);
