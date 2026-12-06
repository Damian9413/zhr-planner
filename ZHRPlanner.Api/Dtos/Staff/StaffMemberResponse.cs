using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Dtos.Staff;

public record StaffMemberResponse(int Id, string Name, StaffRole Role, StaffColor Color, int WorkPlanId);
