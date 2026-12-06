using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Dtos.Activities;

namespace ZHRPlanner.Api.Mappings;

public static class ActivityMappings
{
    // map entity to response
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
            activity.SafetyNotes,
            activity.WorkPlanId
        );
    }
}
