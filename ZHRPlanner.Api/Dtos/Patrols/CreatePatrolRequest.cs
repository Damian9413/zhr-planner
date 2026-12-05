using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.Patrols;

public record CreatePatrolRequest(
    [Required, MaxLength(100)] string Name,
    [Required, Range(1, 100)] int? MemberCount,
    [MaxLength(1000)] string? Notes
);
