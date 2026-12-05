using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace ZHRPlanner.Api;

public class DatabaseExceptionHandler : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        // unique name or link becomes a conflict
        var unique = exception is DbUpdateException dbUpdate
            && dbUpdate.InnerException is PostgresException postgres
            && postgres.SqlState == PostgresErrorCodes.UniqueViolation;

        var status = unique
            ? StatusCodes.Status409Conflict
            : StatusCodes.Status500InternalServerError;

        httpContext.Response.StatusCode = status;
        await httpContext.Response.WriteAsJsonAsync(new ProblemDetails
        {
            Status = status,
            Title = unique ? "Conflict" : "Internal Server Error",
            Detail = unique ? "this value is already used" : "unexpected error"
        }, cancellationToken);

        return true;
    }
}
