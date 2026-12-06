using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.Users;

public record UserActiveRequest([Required] bool? IsActive);
