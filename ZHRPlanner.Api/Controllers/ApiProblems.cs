using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.WebUtilities;

namespace ZHRPlanner.Api.Controllers;

public static class ApiProblems
{
    public static ObjectResult Of(int statusCode, string detail)
    {
        return new ObjectResult(new ProblemDetails
        {
            Status = statusCode,
            Title = ReasonPhrases.GetReasonPhrase(statusCode),
            Detail = detail
        })
        {
            StatusCode = statusCode
        };
    }
}
