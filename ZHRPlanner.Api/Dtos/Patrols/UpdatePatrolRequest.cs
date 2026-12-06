using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.Patrols;

public record UpdatePatrolRequest(
    [Required, MaxLength(100)] string Name,
    [Required, Range(1, 100)] int? MemberCount,
    [MaxLength(50)] string? LeaderName,
    [MaxLength(1000)] string? Notes
);
