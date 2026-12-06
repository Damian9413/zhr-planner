using System.Net;
using System.Net.Http.Json;

namespace ZHRPlanner.Api.IntegrationTests;

public record TaskBody(int Id, string Text, bool IsDone, int StaffMemberId, int? ActivityId);

[Collection("api")]
public class StaffTaskApiTests(ApiFactory factory)
{
    private static readonly DateOnly Day1 = new(2027, 12, 6);

    private static string Url(int planId) => $"/api/workplans/{planId}/tasks";

    // a draft plan with one staff member and one activity
    private async Task<(HttpClient Leader, int PlanId, int StaffId, int ActivityId)> PlanAsync()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(3));
        var staff = await leader.PostAsJsonAsync($"/api/workplans/{planId}/staff", new { name = "Ola", role = "Obozny", color = "Teal" });
        var activity = await TestApi.PostActivityAsync(leader, planId, "Hike", Day1, "First", Day1, "First");
        return (leader, planId,
            (await staff.Content.ReadFromJsonAsync<IdBody>(TestApi.Json))!.Id,
            (await activity.Content.ReadFromJsonAsync<IdBody>(TestApi.Json))!.Id);
    }

    [Fact]
    public async Task Task_ForStaffAndActivity_IsListedOnce()
    {
        var (leader, planId, staffId, activityId) = await PlanAsync();

        var created = await leader.PostAsJsonAsync(Url(planId), new { text = "Buy compasses", staffMemberId = staffId, activityId });
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);

        var list = await leader.GetFromJsonAsync<List<TaskBody>>(Url(planId), TestApi.Json);
        var task = Assert.Single(list!);
        Assert.Equal(staffId, task.StaffMemberId);
        Assert.Equal(activityId, task.ActivityId);
    }

    [Fact]
    public async Task Task_WithStaffFromAnotherPlan_Returns400()
    {
        var (leader, planId, _, _) = await PlanAsync();
        var (_, _, strangerId, _) = await PlanAsync();

        var response = await leader.PostAsJsonAsync(Url(planId), new { text = "Call parents", staffMemberId = strangerId });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("StaffMemberId", await TestApi.ErrorKeysAsync(response));
    }

    [Fact]
    public async Task ApprovedPlan_TaskCanStillBeAddedTickedAndRemoved()
    {
        var (leader, planId, staffId, _) = await PlanAsync();
        var created = await leader.PostAsJsonAsync(Url(planId), new { text = "Pack the first aid kit", staffMemberId = staffId });
        var taskId = (await created.Content.ReadFromJsonAsync<IdBody>(TestApi.Json))!.Id;
        var komenda = await TestApi.KomendaAsync(factory);
        await leader.PostAsync($"/api/workplans/{planId}/submit", null);
        Assert.Equal(HttpStatusCode.OK, (await komenda.PostAsync($"/api/workplans/{planId}/approve", null)).StatusCode);

        var tick = await leader.PatchAsJsonAsync($"{Url(planId)}/{taskId}/done", new { isDone = true });
        var add = await leader.PostAsJsonAsync(Url(planId), new { text = "Buy prizes", staffMemberId = staffId });
        var remove = await leader.DeleteAsync($"{Url(planId)}/{taskId}");

        Assert.Equal(HttpStatusCode.OK, tick.StatusCode);
        Assert.True((await tick.Content.ReadFromJsonAsync<TaskBody>(TestApi.Json))!.IsDone);
        Assert.Equal(HttpStatusCode.Created, add.StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, remove.StatusCode);
    }

    [Fact]
    public async Task DeletedActivity_KeepsTheTask()
    {
        var (leader, planId, staffId, activityId) = await PlanAsync();
        await leader.PostAsJsonAsync(Url(planId), new { text = "Print maps", staffMemberId = staffId, activityId });

        await leader.DeleteAsync($"/api/workplans/{planId}/activities/{activityId}");

        var task = Assert.Single((await leader.GetFromJsonAsync<List<TaskBody>>(Url(planId), TestApi.Json))!);
        Assert.Null(task.ActivityId);
    }

    [Fact]
    public async Task Komenda_CannotTick_Returns403()
    {
        var (leader, planId, staffId, _) = await PlanAsync();
        var created = await leader.PostAsJsonAsync(Url(planId), new { text = "Book the bus", staffMemberId = staffId });
        var taskId = (await created.Content.ReadFromJsonAsync<IdBody>(TestApi.Json))!.Id;
        var komenda = await TestApi.KomendaAsync(factory);

        var response = await komenda.PatchAsJsonAsync($"{Url(planId)}/{taskId}/done", new { isDone = true });

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }
}
