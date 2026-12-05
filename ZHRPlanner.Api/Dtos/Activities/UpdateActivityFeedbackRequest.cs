using System.ComponentModel.DataAnnotations;

namespace ZHRPlanner.Api.Dtos.Activities;

public record UpdateActivityFeedbackRequest([Required, MaxLength(1000)] string Feedback);
