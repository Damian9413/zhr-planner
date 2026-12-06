using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Dtos.Staff;

namespace ZHRPlanner.Api.Mappings;

public static class StaffMappings
{
    // map entity to response
    public static StaffMemberResponse ToResponse(this StaffMember member)
    {
        return new StaffMemberResponse(member.Id, member.Name, member.Role, member.Color, member.WorkPlanId);
    }
}
