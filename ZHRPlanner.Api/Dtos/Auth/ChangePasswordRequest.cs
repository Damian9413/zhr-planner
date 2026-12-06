using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.Auth;

public record ChangePasswordRequest(
    [Required] string CurrentPassword,
    [Required, MinLength(8), MaxLength(200)] string NewPassword
);
