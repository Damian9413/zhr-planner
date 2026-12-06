using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Tests;

public class UserAdminRulesTests
{
    [Theory]
    [InlineData(UserRole.KomendantChoragwi, null, 5, true)]
    [InlineData(UserRole.KomendaHufca, 1, null, true)]
    [InlineData(UserRole.KomendaHufca, 1, 1, true)]
    [InlineData(UserRole.KomendaHufca, 1, 2, false)]
    [InlineData(UserRole.Druzynowy, null, null, false)]
    public void CanManage_ScopeByRole(UserRole adminRole, int? adminHufiecId, int? targetHufiecId, bool expected)
    {
        Assert.Equal(expected, UserAdminRules.CanManage(adminRole, adminHufiecId, targetHufiecId));
    }

    [Theory]
    [InlineData(UserRole.KomendantChoragwi, null, 7, true)]
    [InlineData(UserRole.KomendaHufca, 1, 1, true)]
    [InlineData(UserRole.KomendaHufca, 1, null, true)]
    [InlineData(UserRole.KomendaHufca, 1, 2, false)]
    [InlineData(UserRole.Druzynowy, null, 1, false)]
    public void CanPlaceIn_KomendaOnlyInOwnHufiec(UserRole adminRole, int? adminHufiecId, int? placeHufiecId, bool expected)
    {
        Assert.Equal(expected, UserAdminRules.CanPlaceIn(adminRole, adminHufiecId, placeHufiecId));
    }

    [Theory]
    [InlineData(UserRole.Druzynowy, 3, null, true)]
    [InlineData(UserRole.Druzynowy, null, null, true)]
    [InlineData(UserRole.Druzynowy, 3, 1, false)]
    [InlineData(UserRole.KomendaHufca, null, 1, true)]
    [InlineData(UserRole.KomendaHufca, null, null, false)]
    [InlineData(UserRole.KomendaHufca, 3, 1, false)]
    [InlineData(UserRole.KomendantChoragwi, null, null, true)]
    [InlineData(UserRole.KomendantChoragwi, null, 1, false)]
    public void PlaceFitsRole_EachRoleHasItsPlace(UserRole role, int? troopId, int? hufiecId, bool expected)
    {
        Assert.Equal(expected, UserAdminRules.PlaceFitsRole(role, troopId, hufiecId));
    }
}
