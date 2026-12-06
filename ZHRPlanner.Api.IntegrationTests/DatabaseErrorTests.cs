using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace ZHRPlanner.Api.IntegrationTests;

[Collection("api")]
public class DatabaseErrorTests(ApiFactory factory)
{
    // controllers check duplicates first so no real request reaches this error
    private class UniqueViolationEndpoint : IStartupFilter
    {
        public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
        {
            next(app);
            app.Map("/test/unique-violation", branch => branch.Run(_ =>
                throw new DbUpdateException("save failed", new PostgresException("duplicate", "ERROR", "ERROR", PostgresErrorCodes.UniqueViolation))));
        };
    }

    [Fact]
    public async Task UniqueViolation_ReturnsHttp409()
    {
        var client = factory
            .WithWebHostBuilder(builder => builder.ConfigureServices(services =>
                services.AddTransient<IStartupFilter, UniqueViolationEndpoint>()))
            .CreateClient();

        var response = await client.GetAsync("/test/unique-violation");
        var problem = await response.Content.ReadFromJsonAsync<ProblemDetails>();

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(409, problem!.Status);
    }
}
