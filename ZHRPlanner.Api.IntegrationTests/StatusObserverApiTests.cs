using System.Net;
using System.Net.Http.Json;

namespace ZHRPlanner.Api.IntegrationTests;

public record VersionBody(int Version, string CreatedByName);
public record SnapshotActivityBody(int Id, string Name);
public record SnapshotBody(string Name, List<SnapshotActivityBody> Activities);
public record VersionContentBody(int? Version, SnapshotBody Content);
public record NotificationBody(int Id, int WorkPlanId, string WorkPlanName, string Status, DateTime? ReadAt);
public record VersionedNoteBody(int Id, int? SnapshotVersion);

[Collection("api")]
public class StatusObserverApiTests(ApiFactory factory)
{
    private static readonly DateOnly Day1 = new(2028, 5, 8);

    private static Task<List<VersionBody>?> VersionsAsync(HttpClient client, int planId) =>
        client.GetFromJsonAsync<List<VersionBody>>($"/api/workplans/{planId}/versions", TestApi.Json);

    private static async Task<List<NotificationBody>> NotificationsAsync(HttpClient client, int planId) =>
        (await client.GetFromJsonAsync<List<NotificationBody>>("/api/notifications", TestApi.Json))!
            .Where(n => n.WorkPlanId == planId)
            .ToList();

    [Fact]
    public async Task Submit_KeepsVersionOne_AndTellsKomendaButNotTheAuthor()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));
        await TestApi.PostActivityAsync(leader, planId, "Hike", Day1, "First", Day1, "First");

        await leader.PostAsync($"/api/workplans/{planId}/submit", null);

        var version = Assert.Single((await VersionsAsync(leader, planId))!);
        Assert.Equal(1, version.Version);
        var content = await leader.GetFromJsonAsync<VersionContentBody>($"/api/workplans/{planId}/versions/1", TestApi.Json);
        Assert.Equal("Hike", Assert.Single(content!.Content.Activities).Name);

        var komenda = await TestApi.KomendaAsync(factory);
        Assert.Equal("Submitted", Assert.Single(await NotificationsAsync(komenda, planId)).Status);
        Assert.Empty(await NotificationsAsync(leader, planId));
    }

    [Fact]
    public async Task RequestChanges_TellsTheLeader_AndResubmitKeepsVersionTwo()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreateSubmittedPlanAsync(leader, Day1, Day1.AddDays(2));
        var komenda = await TestApi.KomendaAsync(factory);

        var note = await komenda.PostAsJsonAsync($"/api/workplans/{planId}/notes", new { text = "Add a rest day" });
        Assert.Equal(1, (await note.Content.ReadFromJsonAsync<VersionedNoteBody>(TestApi.Json))!.SnapshotVersion);

        await komenda.PostAsync($"/api/workplans/{planId}/request-changes", null);
        Assert.Equal("ChangesRequest", Assert.Single(await NotificationsAsync(leader, planId)).Status);
        Assert.Single((await VersionsAsync(leader, planId))!);

        // the current plan changes, version 1 stays as it was sent
        await leader.PutAsJsonAsync($"/api/workplans/{planId}", new { name = "Fixed plan", tripType = "ScoutCamp", startDate = Day1, endDate = Day1.AddDays(2) });
        var current = await leader.GetFromJsonAsync<VersionContentBody>($"/api/workplans/{planId}/versions/current", TestApi.Json);
        var first = await leader.GetFromJsonAsync<VersionContentBody>($"/api/workplans/{planId}/versions/1", TestApi.Json);
        Assert.Null(current!.Version);
        Assert.Equal("Fixed plan", current.Content.Name);
        Assert.Equal("Test plan", first!.Content.Name);

        await leader.PostAsync($"/api/workplans/{planId}/submit", null);
        Assert.Equal([2, 1], (await VersionsAsync(leader, planId))!.Select(v => v.Version));
    }

    [Fact]
    public async Task Approve_TellsTheLeader_WithoutNewVersion()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreateSubmittedPlanAsync(leader, Day1, Day1.AddDays(2));
        var komenda = await TestApi.KomendaAsync(factory);

        await komenda.PostAsync($"/api/workplans/{planId}/approve", null);

        Assert.Equal("Approved", Assert.Single(await NotificationsAsync(leader, planId)).Status);
        Assert.Single((await VersionsAsync(leader, planId))!);
    }

    [Fact]
    public async Task MarkRead_IsIdempotent_AndSomeoneElsesIs404()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreateSubmittedPlanAsync(leader, Day1, Day1.AddDays(2));
        var komenda = await TestApi.KomendaAsync(factory);
        var notificationId = Assert.Single(await NotificationsAsync(komenda, planId)).Id;

        var first = await komenda.PatchAsync($"/api/notifications/{notificationId}/read", null);
        var second = await komenda.PatchAsync($"/api/notifications/{notificationId}/read", null);
        var foreign = await leader.PatchAsync($"/api/notifications/{notificationId}/read", null);

        var firstRead = (await first.Content.ReadFromJsonAsync<NotificationBody>(TestApi.Json))!.ReadAt;
        var secondRead = (await second.Content.ReadFromJsonAsync<NotificationBody>(TestApi.Json))!.ReadAt;
        Assert.NotNull(firstRead);
        Assert.NotNull(secondRead);
        // postgres keeps microseconds and .NET keeps 100 ns, so the first answer can differ in the last digit
        Assert.Equal(firstRead.Value, secondRead.Value, TimeSpan.FromMilliseconds(1));
        Assert.Equal(HttpStatusCode.NotFound, foreign.StatusCode);
    }

    [Fact]
    public async Task ReadAll_LeavesNothingUnread()
    {
        var leader = await TestApi.LeaderAsync(factory);
        await TestApi.CreateSubmittedPlanAsync(leader, Day1, Day1.AddDays(2));
        var komenda = await TestApi.KomendaAsync(factory);

        var response = await komenda.PostAsync("/api/notifications/read-all", null);
        var list = await komenda.GetFromJsonAsync<List<NotificationBody>>("/api/notifications", TestApi.Json);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.All(list!, n => Assert.NotNull(n.ReadAt));
    }
}
