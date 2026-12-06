using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.Auth;

public record UpdateProfileRequest(
    [Required, MaxLength(100)] string DisplayName,
    [MaxLength(50)] string? Nickname
);
