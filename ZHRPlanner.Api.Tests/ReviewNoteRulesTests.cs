using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Tests;

public class ReviewNoteRulesTests
{
    private static readonly HashSet<(UserRole Role, WorkPlanStatus Status)> CanAddPairs = new()
    {
        (UserRole.KomendaHufca, WorkPlanStatus.Submitted)
    };

    private static readonly HashSet<(UserRole Role, WorkPlanStatus Status)> CanAddressPairs = new()
    {
        (UserRole.Druzynowy, WorkPlanStatus.ChangesRequest)
    };

    [Theory]
    [MemberData(nameof(AllRolesAndStatuses))]
    public void CanAdd_RoleAndStatus_ReturnsExpected(UserRole role, WorkPlanStatus status)
    {
        Assert.Equal(CanAddPairs.Contains((role, status)), ReviewNoteRules.CanAdd(role, status));
    }

    [Theory]
    [MemberData(nameof(AllRolesAndStatuses))]
    public void CanAddress_RoleAndStatus_ReturnsExpected(UserRole role, WorkPlanStatus status)
    {
        Assert.Equal(CanAddressPairs.Contains((role, status)), ReviewNoteRules.CanAddress(role, status));
    }

    public static IEnumerable<object[]> AllRolesAndStatuses()
    {
        foreach (var role in Enum.GetValues<UserRole>())
        {
            foreach (var status in Enum.GetValues<WorkPlanStatus>())
                yield return new object[] { role, status };
        }
    }
}
