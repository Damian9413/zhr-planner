using System.Net;
using System.Net.Http.Json;

namespace ZHRPlanner.Api.IntegrationTests;

public record AnsweredNoteBody(int Id, bool IsAddressed, string? AddressedNote);

[Collection("api")]
public class NoteReplyApiTests(ApiFactory factory)
{
    private static readonly DateOnly Day1 = new(2027, 10, 4);

    // a submitted plan with one komenda note, sent back for changes
    private async Task<(HttpClient Leader, int PlanId, int NoteId)> NoteToAnswerAsync()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var komenda = await TestApi.KomendaAsync(factory);
        var planId = await TestApi.CreateSubmittedPlanAsync(leader, Day1, Day1.AddDays(3));
        var note = await komenda.PostAsJsonAsync($"/api/workplans/{planId}/notes", new { text = "Add a night game" });
        var noteId = (await note.Content.ReadFromJsonAsync<IdBody>(TestApi.Json))!.Id;
        await komenda.PostAsJsonAsync($"/api/workplans/{planId}/request-changes", new { reviewComment = (string?)null });
        return (leader, planId, noteId);
    }

    [Fact]
    public async Task Reply_KeepsTheNoteOpen_AndEmptyCloseKeepsTheReply()
    {
        var (leader, planId, noteId) = await NoteToAnswerAsync();

        var reply = await leader.PutAsJsonAsync($"/api/workplans/{planId}/notes/{noteId}/reply", new { reply = "Added on Tuesday" });
        Assert.Equal(HttpStatusCode.OK, reply.StatusCode);
        var open = await reply.Content.ReadFromJsonAsync<AnsweredNoteBody>(TestApi.Json);
        Assert.False(open!.IsAddressed);
        Assert.Equal("Added on Tuesday", open.AddressedNote);

        var close = await leader.PatchAsync($"/api/workplans/{planId}/notes/{noteId}/addressed", null);
        var closed = await close.Content.ReadFromJsonAsync<AnsweredNoteBody>(TestApi.Json);
        Assert.True(closed!.IsAddressed);
        Assert.Equal("Added on Tuesday", closed.AddressedNote);
    }

    [Fact]
    public async Task Reply_AfterClose_Returns409()
    {
        var (leader, planId, noteId) = await NoteToAnswerAsync();
        await leader.PatchAsync($"/api/workplans/{planId}/notes/{noteId}/addressed", null);

        var response = await leader.PutAsJsonAsync($"/api/workplans/{planId}/notes/{noteId}/reply", new { reply = "Too late" });

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Reply_ByKomenda_Returns403()
    {
        var (_, planId, noteId) = await NoteToAnswerAsync();
        var komenda = await TestApi.KomendaAsync(factory);

        var response = await komenda.PutAsJsonAsync($"/api/workplans/{planId}/notes/{noteId}/reply", new { reply = "Not mine" });

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Reply_WhilePlanIsSubmitted_Returns409()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var komenda = await TestApi.KomendaAsync(factory);
        var planId = await TestApi.CreateSubmittedPlanAsync(leader, Day1, Day1.AddDays(3));
        var note = await komenda.PostAsJsonAsync($"/api/workplans/{planId}/notes", new { text = "Check the menu" });
        var noteId = (await note.Content.ReadFromJsonAsync<IdBody>(TestApi.Json))!.Id;

        var response = await leader.PutAsJsonAsync($"/api/workplans/{planId}/notes/{noteId}/reply", new { reply = "Early answer" });

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }
}
