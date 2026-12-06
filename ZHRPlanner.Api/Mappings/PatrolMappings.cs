using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Dtos.Patrols;

namespace ZHRPlanner.Api.Mappings;

public static class PatrolMappings
{
    // map entity to response
    public static PatrolResponse ToResponse(this Patrol patrol)
    {
        return new PatrolResponse(
            patrol.Id,
            patrol.Name,
            patrol.MemberCount,
            patrol.LeaderName,
            patrol.Notes,
            patrol.WorkPlanId
        );
    }
}
