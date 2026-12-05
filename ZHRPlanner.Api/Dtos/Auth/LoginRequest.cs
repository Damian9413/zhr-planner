using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.Auth;

public record LoginRequest(
    [Required, MaxLength(200)] string Email,
    [Required] string Password
);
