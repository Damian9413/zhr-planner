namespace ZHRPlanner.Api.Dtos.Activities;

public record ActivityStepResponse(int Id, int Order, string Text, int? ResponsibleStaffId, List<StepGoalResponse> Goals);
