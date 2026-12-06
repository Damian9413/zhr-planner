using System.ComponentModel.DataAnnotations;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Dtos.ReviewNotes;

public record CreatePlanNoteRequest(
    [Required, MaxLength(1000)] string Text,
    DateOnly? Date,
    ScheduleBlock? Block
) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (ReviewNoteRules.IsValidAnchor(Date, Block))
            yield break;

        yield return new ValidationResult(
            "Date and block must be given together.",
            new[] { nameof(Date), nameof(Block) }
        );
    }
}
