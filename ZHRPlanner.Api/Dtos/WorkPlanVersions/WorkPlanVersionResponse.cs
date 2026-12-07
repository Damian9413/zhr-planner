namespace ZHRPlanner.Api.Dtos.WorkPlanVersions;

public record WorkPlanVersionResponse(int Version, DateTime CreatedAt, int CreatedByUserId, string CreatedByName);
