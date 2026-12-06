namespace ZHRPlanner.Api.Dtos.StaffTasks;

public record StaffTaskResponse(int Id, string Text, bool IsDone, int StaffMemberId, int? ActivityId, DateTime CreatedAt, int WorkPlanId);
