using System.ComponentModel.DataAnnotations;
using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Dtos.Staff;

public record StaffMemberRequest(
    [Required, MaxLength(100)] string Name,
    [Required] StaffRole? Role,
    [Required] StaffColor? Color
);
