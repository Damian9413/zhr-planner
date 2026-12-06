using System.Net;
using System.Net.Http.Json;

namespace ZHRPlanner.Api.IntegrationTests;

public record StaffBody(int Id, string Name, string Role, string Color);
public record StepBody(int Order, string Text, int? ResponsibleStaffId);
public record ActivityWithStaffBody(int Id, int? ResponsibleStaffId, string? ResponsiblePerson, List<StepBody> Steps);

[Collection("api")]
public class StaffApiTests(ApiFactory factory)
{
    private static readonly DateOnly Day1 = new(2027, 8, 2);

    private static object Activity(int? staffId, object[] steps, string? person = null) => new
    {
        name = "Game",
        startDate = Day1,
        startBlock = "First",
        endDate = Day1,
        endBlock = "First",
        helperCount = 0,
        responsiblePerson = person,
        responsibleStaffId = staffId,
        steps
    };

    private static async Task<int> AddStaffAsync(HttpClient leader, int planId, string name, string role)
    {
        var response = await leader.PostAsJsonAsync($"/api/workplans/{planId}/staff", new { name, role, color = "Green" });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<StaffBody>(TestApi.Json))!.Id;
    }

    [Fact]
    public async Task Activity_WithStaffAndSteps_IsSavedInOrder()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(3));
        var komendant = await AddStaffAsync(leader, planId, "Anna Komendantka", "Komendant");
        var obozny = await AddStaffAsync(leader, planId, "Piotr Obozny", "Obozny");

        var create = await leader.PostAsJsonAsync($"/api/workplans/{planId}/activities", Activity(komendant, new object[]
        {
            new { text = "Roll call", responsibleStaffId = obozny },
            new { text = "Rules of the game", responsibleStaffId = (int?)null }
        }));
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);

        var activity = await create.Content.ReadFromJsonAsync<ActivityWithStaffBody>(TestApi.Json);
        Assert.Equal(komendant, activity!.ResponsibleStaffId);
        Assert.Equal(new[] { "Roll call", "Rules of the game" }, activity.Steps.Select(s => s.Text));
        Assert.Equal(obozny, activity.Steps[0].ResponsibleStaffId);
    }

    [Fact]
    public async Task Activity_WithStaffFromAnotherPlan_Returns400()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(3));
        var otherPlan = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(3));
        var stranger = await AddStaffAsync(leader, otherPlan, "Ewa Metodyczna", "Metodyczny");

        var response = await leader.PostAsJsonAsync($"/api/workplans/{planId}/activities", Activity(stranger, []));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("ResponsibleStaffId", await TestApi.ErrorKeysAsync(response));
    }

    [Fact]
    public async Task Activity_WithoutAnyResponsible_Returns400()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(3));

        var response = await leader.PostAsJsonAsync($"/api/workplans/{planId}/activities", Activity(null, []));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("ResponsiblePerson", await TestApi.ErrorKeysAsync(response));
    }

    [Fact]
    public async Task Staff_KeepsItsColor_AndNeedsOne()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(3));

        var created = await leader.PostAsJsonAsync($"/api/workplans/{planId}/staff", new { name = "Ola", role = "Obozny", color = "Violet" });
        var withoutColor = await leader.PostAsJsonAsync($"/api/workplans/{planId}/staff", new { name = "Ewa", role = "Obozny" });

        Assert.Equal("Violet", (await created.Content.ReadFromJsonAsync<StaffBody>(TestApi.Json))!.Color);
        Assert.Equal(HttpStatusCode.BadRequest, withoutColor.StatusCode);
        Assert.Contains("Color", await TestApi.ErrorKeysAsync(withoutColor));
    }

    [Fact]
    public async Task Staff_DuplicateName_Returns409()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(3));
        await AddStaffAsync(leader, planId, "Jan Komendant", "Komendant");

        var response = await leader.PostAsJsonAsync($"/api/workplans/{planId}/staff", new { name = "Jan Komendant", role = "Obozny", color = "Blue" });

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }
}
