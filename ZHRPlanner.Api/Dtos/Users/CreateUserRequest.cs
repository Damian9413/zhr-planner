using System.ComponentModel.DataAnnotations;
using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Dtos.Users;

public record CreateUserRequest(
    [Required, EmailAddress, MaxLength(200)] string Email,
    [Required, MaxLength(100)] string DisplayName,
    [Required, MinLength(8), MaxLength(200)] string Password,
    [Required] UserRole? Role,
    int? TroopId,
    int? HufiecId
);
