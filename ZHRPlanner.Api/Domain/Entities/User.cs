using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Domain.Entities;

public class User
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string? Nickname { get; set; }
    public UserRole Role { get; set; }

    // a blocked account cannot log in, its notes stay in the history
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }

    public int? TroopId { get; set; }
    public Troop? Troop { get; set; }

    public int? HufiecId { get; set; }
    public Hufiec? Hufiec { get; set; }
}
