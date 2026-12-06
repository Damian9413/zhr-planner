using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.StaffTasks;

public record StaffTaskDoneRequest([Required] bool? IsDone);
