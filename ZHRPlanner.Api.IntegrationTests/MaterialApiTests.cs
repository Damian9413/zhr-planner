using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace ZHRPlanner.Api.IntegrationTests;

public record MaterialBody(int Id, string Kind, string Title, string? Text, string? Url, string? FileName, string? ContentType);

[Collection("api")]
public class MaterialApiTests(ApiFactory factory)
{
    private static readonly DateOnly Day1 = new(2027, 11, 1);
    private static readonly byte[] Png = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x01];

    private static string Url(int planId) => $"/api/workplans/{planId}/materials";

    private static MultipartFormDataContent FileForm(byte[] content, string fileName, string? title = null)
    {
        var form = new MultipartFormDataContent { { new ByteArrayContent(content), "file", fileName } };
        if (title is not null) form.Add(new StringContent(title), "title");
        return form;
    }

    [Fact]
    public async Task NoteAndLink_AreListedForKomenda()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));

        var note = await leader.PostAsJsonAsync(Url(planId), new { kind = "Note", title = "Menu", text = "Soup on day one" });
        var link = await leader.PostAsJsonAsync(Url(planId), new { kind = "Link", title = "Rules", url = "https://zhr.pl" });
        Assert.Equal(HttpStatusCode.Created, note.StatusCode);
        Assert.Equal(HttpStatusCode.Created, link.StatusCode);

        var komenda = await TestApi.KomendaAsync(factory);
        var list = await komenda.GetFromJsonAsync<List<MaterialBody>>(Url(planId), TestApi.Json);
        Assert.Equal(new[] { "Link", "Note" }, list!.Select(m => m.Kind).Order());
    }

    [Fact]
    public async Task LinkWithJavascript_Returns400()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));

        var response = await leader.PostAsJsonAsync(Url(planId), new { kind = "Link", title = "Bad", url = "javascript:alert(1)" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("Url", await TestApi.ErrorKeysAsync(response));
    }

    [Fact]
    public async Task PngFile_IsSavedWithItsType()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));

        var upload = await leader.PostAsync($"{Url(planId)}/files", FileForm(Png, "map.png", "Map of the camp"));
        Assert.Equal(HttpStatusCode.Created, upload.StatusCode);
        var saved = await upload.Content.ReadFromJsonAsync<MaterialBody>(TestApi.Json);
        Assert.Equal("Map of the camp", saved!.Title);

        var download = await leader.GetAsync($"{Url(planId)}/{saved.Id}/file");
        Assert.Equal("image/png", download.Content.Headers.ContentType?.MediaType);
        Assert.Equal(Png, await download.Content.ReadAsByteArrayAsync());
    }

    [Fact]
    public async Task FileWithWrongBytes_Returns400()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));

        var response = await leader.PostAsync($"{Url(planId)}/files", FileForm("MZ fake"u8.ToArray(), "photo.png"));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("file", await TestApi.ErrorKeysAsync(response));
    }

    [Fact]
    public async Task Komenda_CannotAddNote_Returns403()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));
        var komenda = await TestApi.KomendaAsync(factory);

        var response = await komenda.PostAsJsonAsync(Url(planId), new { kind = "Note", title = "Hi", text = "Not mine" });

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task ChangingTheKind_Returns400()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));
        var note = await leader.PostAsJsonAsync(Url(planId), new { kind = "Note", title = "Menu", text = "Soup" });
        var id = (await note.Content.ReadFromJsonAsync<IdBody>(TestApi.Json))!.Id;

        var response = await leader.PutAsJsonAsync($"{Url(planId)}/{id}", new { kind = "Link", title = "Menu", url = "https://zhr.pl" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("Kind", await TestApi.ErrorKeysAsync(response));
    }
}
