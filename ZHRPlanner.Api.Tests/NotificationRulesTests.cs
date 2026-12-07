using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Tests;

public class NotificationRulesTests
{
    [Theory]
    [InlineData(WorkPlanStatus.Submitted, UserRole.KomendaHufca)]
    [InlineData(WorkPlanStatus.ChangesRequest, UserRole.Druzynowy)]
    [InlineData(WorkPlanStatus.Approved, UserRole.Druzynowy)]
    [InlineData(WorkPlanStatus.Draft, null)]
    public void RecipientRole_IsThePersonWithTheNextMove(WorkPlanStatus to, UserRole? expected)
    {
        Assert.Equal(expected, NotificationRules.RecipientRole(to));
    }

    [Fact]
    public void RecipientRole_NeverTheCommandant()
    {
        Assert.DoesNotContain(UserRole.KomendantChoragwi, Enum.GetValues<WorkPlanStatus>().Select(NotificationRules.RecipientRole));
    }
}
