using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Dtos.Users;

public record UserResponse(
    int Id,
    string Email,
    string DisplayName,
    string? Nickname,
    UserRole Role,
    int? TroopId,
    int? HufiecId,
    bool IsActive,
    DateTime CreatedAt
);
