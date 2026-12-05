using System.Security.Claims;
using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

public record CurrentUser(int Id, UserRole Role, int? TroopId, int? HufiecId)
{
    public static CurrentUser From(ClaimsPrincipal principal)
    {
        var id = int.Parse(principal.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var role = Enum.Parse<UserRole>(principal.FindFirstValue(ClaimTypes.Role)!);
        return new CurrentUser(id, role, ReadOptional(principal, "troopId"), ReadOptional(principal, "hufiecId"));
    }

    private static int? ReadOptional(ClaimsPrincipal principal, string claimType)
    {
        var value = principal.FindFirstValue(claimType);
        if (string.IsNullOrEmpty(value))
            return null;

        return int.Parse(value);
    }
}
