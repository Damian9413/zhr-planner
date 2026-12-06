using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;

namespace ZHRPlanner.Api.IntegrationTests;

// the api in development mode on its own test database
public class ApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    public static string ConnectionString { get; } =
        Environment.GetEnvironmentVariable("ZHRPLANNER_TEST_DB")
        ?? "Host=localhost;Port=5432;Database=zhrplanner_integration;Username=zhrplanner;Password=devpassword";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // development mode migrates and seeds the dev accounts
        builder.UseEnvironment("Development");
        builder.UseSetting("ConnectionStrings:DefaultConnection", ConnectionString);
    }

    // every test run starts from an empty database
    public async Task InitializeAsync()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>().UseNpgsql(ConnectionString).Options;
        await using var db = new AppDbContext(options);
        await db.Database.EnsureDeletedAsync();
        CreateClient().Dispose();
    }

    Task IAsyncLifetime.DisposeAsync() => Task.CompletedTask;
}

[CollectionDefinition("api")]
public class ApiCollection : ICollectionFixture<ApiFactory>;
