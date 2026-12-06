using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;

namespace ZHRPlanner.Api.IntegrationTests;

public record AttachmentBody(int Id, string FileName, int SizeBytes);

[Collection("api")]
public class AttachmentApiTests(ApiFactory factory)
{
    private static readonly DateOnly Day1 = new(2027, 9, 6);
    private static readonly byte[] Pdf = Encoding.ASCII.GetBytes("%PDF-1.7\nsmall test file\n%%EOF");

    private static MultipartFormDataContent FileForm(byte[] content, string fileName)
    {
        var file = new ByteArrayContent(content);
        file.Headers.ContentType = new MediaTypeHeaderValue("application/pdf");
        return new MultipartFormDataContent { { file, "file", fileName } };
    }

    private static async Task<(int PlanId, int ActivityId)> PlanWithActivityAsync(HttpClient leader)
    {
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(3));
        var response = await TestApi.PostActivityAsync(leader, planId, "Hike", Day1, "First", Day1, "First");
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var activity = await response.Content.ReadFromJsonAsync<IdBody>(TestApi.Json);
        return (planId, activity!.Id);
    }

    private static string Url(int planId, int activityId) => $"/api/workplans/{planId}/activities/{activityId}/attachments";

    [Fact]
    public async Task Pdf_IsSavedAndKomendaCanDownloadIt()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var (planId, activityId) = await PlanWithActivityAsync(leader);

        var upload = await leader.PostAsync(Url(planId, activityId), FileForm(Pdf, "../map.pdf"));
        Assert.Equal(HttpStatusCode.Created, upload.StatusCode);
        var saved = await upload.Content.ReadFromJsonAsync<AttachmentBody>(TestApi.Json);
        Assert.Equal("map.pdf", saved!.FileName);
        Assert.Equal(Pdf.Length, saved.SizeBytes);

        var komenda = await TestApi.KomendaAsync(factory);
        var download = await komenda.GetAsync($"{Url(planId, activityId)}/{saved.Id}");
        Assert.Equal(HttpStatusCode.OK, download.StatusCode);
        Assert.Equal("application/pdf", download.Content.Headers.ContentType?.MediaType);
        Assert.Equal(Pdf, await download.Content.ReadAsByteArrayAsync());
    }

    [Fact]
    public async Task FileThatIsNotPdf_Returns400()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var (planId, activityId) = await PlanWithActivityAsync(leader);

        var response = await leader.PostAsync(Url(planId, activityId), FileForm(Encoding.ASCII.GetBytes("<html></html>"), "fake.pdf"));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("file", await TestApi.ErrorKeysAsync(response));
    }

    [Fact]
    public async Task FileOverTheLimit_Returns400()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var (planId, activityId) = await PlanWithActivityAsync(leader);
        var big = new byte[5 * 1024 * 1024 + 1];
        Pdf.CopyTo(big, 0);

        var response = await leader.PostAsync(Url(planId, activityId), FileForm(big, "big.pdf"));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Komenda_CannotUpload_Returns403()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var (planId, activityId) = await PlanWithActivityAsync(leader);
        var komenda = await TestApi.KomendaAsync(factory);

        var response = await komenda.PostAsync(Url(planId, activityId), FileForm(Pdf, "map.pdf"));

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task UploadToSubmittedPlan_Returns409()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var (planId, activityId) = await PlanWithActivityAsync(leader);
        Assert.Equal(HttpStatusCode.OK, (await leader.PostAsync($"/api/workplans/{planId}/submit", null)).StatusCode);

        var response = await leader.PostAsync(Url(planId, activityId), FileForm(Pdf, "map.pdf"));

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }
}
