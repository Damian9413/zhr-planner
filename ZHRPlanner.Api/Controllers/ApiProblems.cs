using Microsoft.AspNetCore.Mvc;

namespace ZHRPlanner.Api.Controllers;

public static class ApiProblems
{
    public static ObjectResult Of(int statusCode, string detail)
    {
        var title = statusCode == StatusCodes.Status403Forbidden ? "Forbidden" : "Conflict";
        return new ObjectResult(new ProblemDetails
        {
            Status = statusCode,
            Title = title,
            Detail = detail
        })
        {
            StatusCode = statusCode
        };
    }
}
