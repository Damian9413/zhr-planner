using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Dtos.Notifications;

public record NotificationResponse(int Id, int WorkPlanId, string WorkPlanName, WorkPlanStatus Status, DateTime CreatedAt, DateTime? ReadAt);
