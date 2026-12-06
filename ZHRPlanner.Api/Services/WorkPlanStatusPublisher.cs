namespace ZHRPlanner.Api.Services;

// the subject of the observer pattern: it tells every observer from DI about a status change
public class WorkPlanStatusPublisher
{
    private readonly IEnumerable<IWorkPlanStatusObserver> _observers;

    public WorkPlanStatusPublisher(IEnumerable<IWorkPlanStatusObserver> observers)
    {
        _observers = observers;
    }

    // one by one, because they share one DbContext; an error goes up and nothing is saved
    public async Task PublishAsync(WorkPlanStatusChanged change)
    {
        foreach (var observer in _observers)
            await observer.OnStatusChangedAsync(change);
    }
}
