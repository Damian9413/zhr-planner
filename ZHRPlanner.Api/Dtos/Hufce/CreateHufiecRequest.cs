using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.Hufce;

public record CreateHufiecRequest([Required, MaxLength(200)] string Name);
