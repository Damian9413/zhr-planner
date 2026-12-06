using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.Auth;

public record RegisterRequest(
    [Required, EmailAddress, MaxLength(200)] string Email,
    [Required, MaxLength(100)] string DisplayName,
    [Required, MinLength(8), MaxLength(200)] string Password
);
