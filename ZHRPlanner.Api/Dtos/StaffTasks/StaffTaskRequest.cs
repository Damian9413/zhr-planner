using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.StaffTasks;

public record StaffTaskRequest(
    [Required, MaxLength(300)] string Text,
    [Required] int? StaffMemberId,
    int? ActivityId
);
