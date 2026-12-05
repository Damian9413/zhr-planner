using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Tests;

public class WorkPlanStatusFlowTests
{
    [Theory]
    [InlineData(WorkPlanStatus.Draft, WorkPlanStatus.Submitted)]
    [InlineData(WorkPlanStatus.Submitted, WorkPlanStatus.ChangesRequest)]
    [InlineData(WorkPlanStatus.Submitted, WorkPlanStatus.Approved)]
    [InlineData(WorkPlanStatus.ChangesRequest, WorkPlanStatus.Submitted)]
    public void CanChange_AllowedTransition_ReturnsTrue(WorkPlanStatus from, WorkPlanStatus to)
    {
        Assert.True(WorkPlanStatusFlow.CanChange(from, to));
    }

    [Theory]
    [InlineData(WorkPlanStatus.Draft, WorkPlanStatus.Approved)]
    [InlineData(WorkPlanStatus.Approved, WorkPlanStatus.Draft)]
    [InlineData(WorkPlanStatus.ChangesRequest, WorkPlanStatus.Approved)]
    [InlineData(WorkPlanStatus.Approved, WorkPlanStatus.Submitted)]
    public void CanChange_ForbiddenTransition_ReturnsFalse(WorkPlanStatus from, WorkPlanStatus to)
    {
        Assert.False(WorkPlanStatusFlow.CanChange(from, to));
    }
}
