using System.Net;
using System.Net.Http.Json;

namespace ZHRPlanner.Api.IntegrationTests;

[Collection("api")]
public class ScheduleApiTests(ApiFactory factory)
{
    private static readonly DateOnly Day1 = new(2027, 7, 5);
    private static readonly DateOnly Day6 = new(2027, 7, 10);

    [Fact]
    public async Task Activities_HikeOverTwoDays_ListIsInDayAndBlockOrder()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day6);

        var hike = await TestApi.PostActivityAsync(leader, planId, "Hike", Day1, "Second", Day1.AddDays(1), "First");
        Assert.Equal(HttpStatusCode.Created, hike.StatusCode);
        await TestApi.PostActivityAsync(leader, planId, "Campfire", Day1, "Evening", Day1, "Evening");
        await TestApi.PostActivityAsync(leader, planId, "Roll call", Day1, "First", Day1, "First");
        await TestApi.PostActivityAsync(leader, planId, "Game", Day1, "First", Day1, "First");

        var list = await leader.GetFromJsonAsync<List<ActivityBody>>($"/api/workplans/{planId}/activities", TestApi.Json);
        Assert.NotNull(list);

        Assert.Equal(new[] { "Roll call", "Game", "Hike", "Campfire" }, list.Select(a => a.Name));
        Assert.Equal(new[] { 0, 1 }, list.Take(2).Select(a => a.Order));
        Assert.Equal(Day1.AddDays(1), list[2].EndDate);
        Assert.Equal("First", list[2].EndBlock);
    }

    [Fact]
    public async Task PlanNote_DateWithoutBlock_Returns400()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var komenda = await TestApi.KomendaAsync(factory);
        var planId = await TestApi.CreateSubmittedPlanAsync(leader, Day1, Day6);

        var response = await komenda.PostAsJsonAsync($"/api/workplans/{planId}/notes", new { text = "Odd", date = Day1 });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("Date", await TestApi.ErrorKeysAsync(response));
    }

    [Fact]
    public async Task PlanNote_EmptyCell_IsListedWithDateAndBlock()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var komenda = await TestApi.KomendaAsync(factory);
        var planId = await TestApi.CreateSubmittedPlanAsync(leader, Day1, Day6);

        var response = await komenda.PostAsJsonAsync($"/api/workplans/{planId}/notes", new
        {
            text = "Activities missing here",
            date = Day1.AddDays(2),
            block = "Second"
        });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        var rounds = await komenda.GetFromJsonAsync<List<RoundBody>>($"/api/workplans/{planId}/reviews", TestApi.Json);
        Assert.NotNull(rounds);
        var note = rounds.Single().Notes.Single();
        Assert.Null(rounds.Single().RoundNumber);
        Assert.Equal(Day1.AddDays(2), note.Date);
        Assert.Equal("Second", note.Block);
        Assert.False(note.IsRoundComment);
    }

    [Fact]
    public async Task PlanNoteAndRoundComment_SameRound_DifferByKind()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var komenda = await TestApi.KomendaAsync(factory);
        var planId = await TestApi.CreateSubmittedPlanAsync(leader, Day1, Day6);

        await komenda.PostAsJsonAsync($"/api/workplans/{planId}/notes", new { text = "Add a daily schedule" });
        var changes = await komenda.PostAsJsonAsync($"/api/workplans/{planId}/request-changes", new { reviewComment = "Fix the schedule" });
        Assert.Equal(HttpStatusCode.OK, changes.StatusCode);

        var rounds = await leader.GetFromJsonAsync<List<RoundBody>>($"/api/workplans/{planId}/reviews", TestApi.Json);
        var round = rounds!.Single();
        Assert.Equal(1, round.RoundNumber);
        Assert.Contains(round.Notes, n => n.Text == "Add a daily schedule" && !n.IsRoundComment && n.Date is null);
        Assert.Contains(round.Notes, n => n.Text == "Fix the schedule" && n.IsRoundComment);
    }

    [Fact]
    public async Task RoundComment_MarkedAsAddressed_Returns409()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var komenda = await TestApi.KomendaAsync(factory);
        var planId = await TestApi.CreateSubmittedPlanAsync(leader, Day1, Day6);
        await komenda.PostAsJsonAsync($"/api/workplans/{planId}/request-changes", new { reviewComment = "Fix it" });

        var rounds = await leader.GetFromJsonAsync<List<RoundBody>>($"/api/workplans/{planId}/reviews", TestApi.Json);
        var comment = rounds!.Single().Notes.Single(n => n.IsRoundComment);
        var response = await leader.PatchAsync($"/api/workplans/{planId}/notes/{comment.Id}/addressed", null);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }
}
