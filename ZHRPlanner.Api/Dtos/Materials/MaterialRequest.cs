using System.ComponentModel.DataAnnotations;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Domain.Rules;

namespace ZHRPlanner.Api.Dtos.Materials;

// a note or a link, a file goes to the files endpoint
public record MaterialRequest(
    [Required] MaterialKind? Kind,
    [Required, MaxLength(200)] string Title,
    [MaxLength(4000)] string? Text,
    [MaxLength(1000)] string? Url
) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Kind == MaterialKind.File)
            yield return new ValidationResult("Send a file to the files endpoint.", new[] { nameof(Kind) });

        if (Kind == MaterialKind.Note && string.IsNullOrWhiteSpace(Text))
            yield return new ValidationResult("A note needs some text.", new[] { nameof(Text) });

        if (Kind == MaterialKind.Link && !MaterialRules.IsWebLink(Url))
            yield return new ValidationResult("A link must start with http:// or https://.", new[] { nameof(Url) });
    }
}
