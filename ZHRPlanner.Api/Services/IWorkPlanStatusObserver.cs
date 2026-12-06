namespace ZHRPlanner.Api.Services;

// an observer only adds rows to the context, the status service saves everything once
public interface IWorkPlanStatusObserver
{
    Task OnStatusChangedAsync(WorkPlanStatusChanged change);
}
