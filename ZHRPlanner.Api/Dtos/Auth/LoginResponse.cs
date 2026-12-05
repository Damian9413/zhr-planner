using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Dtos.Auth;

public record LoginResponse(string Token, UserRole Role, DateTime ExpiresAt);
