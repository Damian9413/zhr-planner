using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Tests;

public class PlanAccessRulesTests
{
    [Theory]
    [MemberData(nameof(AllRolesAndStatuses))]
    public void For_RolePlaceAndStatus_ReturnsPermission(
        UserRole role,
        bool sameTroop,
        bool sameHufiec,
        WorkPlanStatus status,
        PlanPermission expected)
    {
        Assert.Equal(expected, PlanAccessRules.For(role, sameTroop, sameHufiec, status));
    }

    public static IEnumerable<object[]> AllRolesAndStatuses()
    {
        foreach (var status in new[] { WorkPlanStatus.Draft, WorkPlanStatus.ChangesRequest })
        {
            yield return Row(UserRole.Druzynowy, true, true, status, PlanPermission.Edit);
            yield return Row(UserRole.Druzynowy, true, false, status, PlanPermission.Edit);
        }

        foreach (var status in new[] { WorkPlanStatus.Submitted, WorkPlanStatus.Approved })
        {
            yield return Row(UserRole.Druzynowy, true, true, status, PlanPermission.Locked);
            yield return Row(UserRole.Druzynowy, true, false, status, PlanPermission.Locked);
        }

        foreach (var status in Enum.GetValues<WorkPlanStatus>())
        {
            yield return Row(UserRole.Druzynowy, false, true, status, PlanPermission.Hidden);
            yield return Row(UserRole.Druzynowy, false, false, status, PlanPermission.Hidden);

            yield return Row(UserRole.KomendaHufca, true, true, status, PlanPermission.ReadOnly);
            yield return Row(UserRole.KomendaHufca, false, true, status, PlanPermission.ReadOnly);
            yield return Row(UserRole.KomendaHufca, true, false, status, PlanPermission.Hidden);
            yield return Row(UserRole.KomendaHufca, false, false, status, PlanPermission.Hidden);

            yield return Row(UserRole.KomendantChoragwi, true, true, status, PlanPermission.ReadOnly);
            yield return Row(UserRole.KomendantChoragwi, false, true, status, PlanPermission.ReadOnly);
            yield return Row(UserRole.KomendantChoragwi, true, false, status, PlanPermission.ReadOnly);
            yield return Row(UserRole.KomendantChoragwi, false, false, status, PlanPermission.ReadOnly);
        }
    }

    private static object[] Row(
        UserRole role,
        bool sameTroop,
        bool sameHufiec,
        WorkPlanStatus status,
        PlanPermission expected)
    {
        return new object[] { role, sameTroop, sameHufiec, status, expected };
    }
}
