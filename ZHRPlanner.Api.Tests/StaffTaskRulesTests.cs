using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Tests;

public class StaffTaskRulesTests
{
    [Theory]
    [InlineData(UserRole.Druzynowy, WorkPlanStatus.Draft, true)]
    [InlineData(UserRole.Druzynowy, WorkPlanStatus.ChangesRequest, true)]
    [InlineData(UserRole.Druzynowy, WorkPlanStatus.Submitted, false)]
    [InlineData(UserRole.Druzynowy, WorkPlanStatus.Approved, false)]
    [InlineData(UserRole.KomendaHufca, WorkPlanStatus.Draft, false)]
    [InlineData(UserRole.KomendantChoragwi, WorkPlanStatus.ChangesRequest, false)]
    public void CanAddOrRemove_OnlyLeaderOnEditablePlan(UserRole role, WorkPlanStatus status, bool expected)
    {
        Assert.Equal(expected, StaffTaskRules.CanAddOrRemove(role, status));
    }
}
