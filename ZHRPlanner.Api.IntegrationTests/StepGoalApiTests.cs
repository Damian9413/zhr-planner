using System.Net;
using System.Net.Http.Json;

namespace ZHRPlanner.Api.IntegrationTests;

public record CoverageBody(int GoalId, int WeightSum, bool IsCovered);

[Collection("api")]
public class StepGoalApiTests(ApiFactory factory)
{
    private static readonly DateOnly Day1 = new(2028, 1, 10);

    private static object Game(int goalId, int firstWeight, int secondWeight) => new
    {
        name = "Field game",
        startDate = Day1,
        startBlock = "Second",
        endDate = Day1,
        endBlock = "Second",
        helperCount = 2,
        responsiblePerson = "Druzynowy",
        steps = new object[]
        {
            new { text = "Find the map", goals = new[] { new { goalId, weight = firstWeight } } },
            new { text = "Cross the river", goals = new[] { new { goalId, weight = secondWeight } } }
        }
    };

    private static async Task<int> AddGoalAsync(HttpClient leader, int planId)
    {
        var goal = await leader.PostAsJsonAsync($"/api/workplans/{planId}/goals", new { name = "Teamwork", category = "Scouting" });
        return (await goal.Content.ReadFromJsonAsync<IdBody>(TestApi.Json))!.Id;
    }

    [Fact]
    public async Task GoalsOfPoints_CountForCoverage()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));
        var goalId = await AddGoalAsync(leader, planId);

        var created = await leader.PostAsJsonAsync($"/api/workplans/{planId}/activities", Game(goalId, 5, 5));
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);

        var coverage = await leader.GetFromJsonAsync<List<CoverageBody>>($"/api/workplans/{planId}/goal-coverage", TestApi.Json);
        var row = Assert.Single(coverage!);
        Assert.Equal(10, row.WeightSum);
        Assert.True(row.IsCovered);
    }

    [Fact]
    public async Task GoalOfAnotherPlan_OnAPoint_Returns400()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));
        var otherPlan = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));
        var strangerGoal = await AddGoalAsync(leader, otherPlan);

        var response = await leader.PostAsJsonAsync($"/api/workplans/{planId}/activities", Game(strangerGoal, 3, 3));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("Steps", await TestApi.ErrorKeysAsync(response));
    }
}
