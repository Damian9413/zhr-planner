using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;

namespace ZHRPlanner.Api.IntegrationTests;

public record LoginBody(string Token);
public record IdBody(int Id);
public record ActivityBody(int Id, string Name, DateOnly StartDate, string StartBlock, DateOnly EndDate, string EndBlock, int Order);
public record NoteBody(int Id, DateOnly? Date, string? Block, bool IsRoundComment, string? Text);
public record RoundBody(int? RoundNumber, List<NoteBody> Notes);

// small helpers so tests read like the real flow
public static class TestApi
{
    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public static Task<HttpClient> LeaderAsync(ApiFactory factory) =>
        LoginAsync(factory, "druzynowy@example.com", "dev-druzynowy");

    public static Task<HttpClient> KomendaAsync(ApiFactory factory) =>
        LoginAsync(factory, "komenda@example.com", "dev-komenda");

    public static Task<HttpClient> KomendantAsync(ApiFactory factory) =>
        LoginAsync(factory, "komendant@example.com", "dev-komendant");

    // every test makes its own accounts, so emails never clash between tests
    public static string UniqueEmail() => $"user-{Guid.NewGuid():N}@example.com";

    // log in like the browser and keep the token on the client
    public static async Task<HttpClient> LoginAsync(WebApplicationFactory<Program> factory, string email, string password)
    {
        var client = factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/auth/login", new { email, password });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var login = await response.Content.ReadFromJsonAsync<LoginBody>(Json);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", login!.Token);
        return client;
    }

    // each test gets its own draft plan
    public static async Task<int> CreatePlanAsync(HttpClient leader, DateOnly start, DateOnly end)
    {
        var troops = await leader.GetFromJsonAsync<List<IdBody>>("/api/troops", Json);
        var response = await leader.PostAsJsonAsync("/api/workplans", new
        {
            name = "Test plan",
            tripType = "ScoutCamp",
            startDate = start,
            endDate = end,
            troopId = troops![0].Id
        });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<IdBody>(Json))!.Id;
    }

    public static async Task<int> CreateSubmittedPlanAsync(HttpClient leader, DateOnly start, DateOnly end)
    {
        var planId = await CreatePlanAsync(leader, start, end);
        var response = await leader.PostAsync($"/api/workplans/{planId}/submit", null);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return planId;
    }

    public static Task<HttpResponseMessage> PostActivityAsync(
        HttpClient leader, int planId, string name,
        DateOnly startDate, string startBlock, DateOnly endDate, string endBlock)
    {
        return leader.PostAsJsonAsync($"/api/workplans/{planId}/activities", new
        {
            name,
            startDate,
            startBlock,
            endDate,
            endBlock,
            helperCount = 1,
            responsiblePerson = "Druzynowy"
        });
    }

    public static async Task<List<string>> ErrorKeysAsync(HttpResponseMessage response)
    {
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        return body.RootElement.GetProperty("errors").EnumerateObject().Select(p => p.Name).ToList();
    }
}
