using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Dtos.Activities;

namespace ZHRPlanner.Api.Mappings;

public static class ActivityMappings
{
    // map entity to response, steps in their order
    public static ActivityResponse ToResponse(this Activity activity)
    {
        return new ActivityResponse(
            activity.Id,
            activity.Name,
            activity.Description,
            activity.StartDate,
            activity.StartBlock,
            activity.EndDate,
            activity.EndBlock,
            activity.Order,
            activity.StartTime,
            activity.EndTime,
            activity.Location,
            activity.NeededItems,
            activity.HelperCount,
            activity.ResponsiblePerson,
            activity.ResponsibleStaffId,
            activity.SafetyNotes,
            activity.Steps
                .OrderBy(s => s.Order)
                .Select(s => new ActivityStepResponse(
                    s.Id, s.Order, s.Text, s.ResponsibleStaffId,
                    s.Goals.Select(g => new StepGoalResponse(g.GoalId, g.Weight)).ToList()))
                .ToList(),
            activity.WorkPlanId
        );
    }
}
