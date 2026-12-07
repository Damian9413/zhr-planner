using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Tests;

public class WorkPlanStatusPublisherTests
{
    private static readonly WorkPlanStatusChanged Change =
        new(1, 2, 3, WorkPlanStatus.Draft, WorkPlanStatus.Submitted, 4, new DateTime(2027, 1, 1, 0, 0, 0, DateTimeKind.Utc));

    private sealed class RecordingObserver(List<string> calls, string name) : IWorkPlanStatusObserver
    {
        public Task OnStatusChangedAsync(WorkPlanStatusChanged change)
        {
            calls.Add($"{name}:{change.To}");
            return Task.CompletedTask;
        }
    }

    private sealed class FailingObserver : IWorkPlanStatusObserver
    {
        public Task OnStatusChangedAsync(WorkPlanStatusChanged change) => throw new InvalidOperationException("broken");
    }

    [Fact]
    public async Task Publish_TellsEveryObserverOnceInOrder()
    {
        var calls = new List<string>();
        var publisher = new WorkPlanStatusPublisher([new RecordingObserver(calls, "a"), new RecordingObserver(calls, "b")]);

        await publisher.PublishAsync(Change);

        Assert.Equal(["a:Submitted", "b:Submitted"], calls);
    }

    [Fact]
    public async Task Publish_LetsAnErrorGoUp_AndStops()
    {
        var calls = new List<string>();
        var publisher = new WorkPlanStatusPublisher([new FailingObserver(), new RecordingObserver(calls, "b")]);

        await Assert.ThrowsAsync<InvalidOperationException>(() => publisher.PublishAsync(Change));
        Assert.Empty(calls);
    }
}
