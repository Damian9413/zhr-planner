using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

public static class UserAdminRules
{
    // komenda manages accounts without a place and accounts of its own hufiec, the commandant manages all
    public static bool CanManage(UserRole adminRole, int? adminHufiecId, int? targetHufiecId)
    {
        return adminRole switch
        {
            UserRole.KomendantChoragwi => true,
            UserRole.KomendaHufca => targetHufiecId is null || targetHufiecId == adminHufiecId,
            _ => false
        };
    }

    // komenda puts people only into its own hufiec and its troops
    public static bool CanPlaceIn(UserRole adminRole, int? adminHufiecId, int? placeHufiecId)
    {
        return adminRole switch
        {
            UserRole.KomendantChoragwi => true,
            UserRole.KomendaHufca => placeHufiecId is null || placeHufiecId == adminHufiecId,
            _ => false
        };
    }

    // a leader has a troop or nothing yet, komenda has a hufiec, the commandant has no place
    public static bool PlaceFitsRole(UserRole role, int? troopId, int? hufiecId)
    {
        return role switch
        {
            UserRole.Druzynowy => hufiecId is null,
            UserRole.KomendaHufca => hufiecId is not null && troopId is null,
            UserRole.KomendantChoragwi => troopId is null && hufiecId is null,
            _ => false
        };
    }
}
