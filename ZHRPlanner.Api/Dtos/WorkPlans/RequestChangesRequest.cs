using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.WorkPlans;

public record RequestChangesRequest([MaxLength(1000)] string? ReviewComment);
