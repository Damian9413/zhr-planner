using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace ZHRPlanner.Api;

public class DatabaseExceptionHandler : IExceptionHandler
{
    private readonly IProblemDetailsService _problemDetails;
    private readonly ILogger<DatabaseExceptionHandler> _logger;

    public DatabaseExceptionHandler(
        IProblemDetailsService problemDetails,
        ILogger<DatabaseExceptionHandler> logger)
    {
        _problemDetails = problemDetails;
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        if (exception is not DbUpdateException { InnerException: PostgresException postgres })
            return false;

        // map known postgres errors to http status
        (int Status, string Detail)? mapped = postgres.SqlState switch
        {
            PostgresErrorCodes.UniqueViolation => (StatusCodes.Status409Conflict, "This value is already used"),
            PostgresErrorCodes.ForeignKeyViolation => (StatusCodes.Status409Conflict, "This record is still used and cannot be changed"),
            PostgresErrorCodes.CheckViolation => (StatusCodes.Status400BadRequest, "This value is not allowed"),
            _ => null
        };

        if (mapped is null)
            return false;

        _logger.LogWarning(exception, "Database error {SqlState}", postgres.SqlState);

        // the exception middleware already set 500
        httpContext.Response.StatusCode = mapped.Value.Status;
        await _problemDetails.WriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            Exception = exception,
            ProblemDetails = new ProblemDetails
            {
                Status = mapped.Value.Status,
                Title = ReasonPhrases.GetReasonPhrase(mapped.Value.Status),
                Detail = mapped.Value.Detail
            }
        });

        return true;
    }
}
