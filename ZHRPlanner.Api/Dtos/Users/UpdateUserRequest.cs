using System.ComponentModel.DataAnnotations;
using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Dtos.Users;

public record UpdateUserRequest(
    [Required, MaxLength(100)] string DisplayName,
    [Required] UserRole? Role,
    int? TroopId,
    int? HufiecId
);
