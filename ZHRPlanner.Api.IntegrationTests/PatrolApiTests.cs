using System.Net;
using System.Net.Http.Json;

namespace ZHRPlanner.Api.IntegrationTests;

public record PatrolBody(int Id, string Name, string? LeaderName);

[Collection("api")]
public class PatrolApiTests(ApiFactory factory)
{
    private static readonly DateOnly Day1 = new(2028, 2, 7);

    [Fact]
    public async Task Patrol_KeepsTheLeaderNickname()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));

        var created = await leader.PostAsJsonAsync($"/api/workplans/{planId}/patrols", new { name = "Wilki", memberCount = 6, leaderName = "Kuba" });

        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        Assert.Equal("Kuba", (await created.Content.ReadFromJsonAsync<PatrolBody>(TestApi.Json))!.LeaderName);
    }

    [Fact]
    public async Task Patrol_LeaderNameOver50_Returns400()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));

        var response = await leader.PostAsJsonAsync($"/api/workplans/{planId}/patrols", new { name = "Orly", memberCount = 6, leaderName = new string('x', 51) });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("LeaderName", await TestApi.ErrorKeysAsync(response));
    }
}
