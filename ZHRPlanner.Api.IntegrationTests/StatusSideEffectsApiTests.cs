using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.IntegrationTests;

public record StatusBody(string Status);

[Collection("api")]
public class StatusSideEffectsApiTests(ApiFactory factory)
{
    private static readonly DateOnly Day1 = new(2028, 9, 4);
    private const string Password = "haslo-testowe";

    private sealed class FailingObserver : IWorkPlanStatusObserver
    {
        public Task OnStatusChangedAsync(WorkPlanStatusChanged change) => throw new InvalidOperationException("observer failed");
    }

    private static async Task<List<NotificationBody>> NotificationsAsync(HttpClient client, int planId) =>
        (await client.GetFromJsonAsync<List<NotificationBody>>("/api/notifications", TestApi.Json))!
            .Where(n => n.WorkPlanId == planId)
            .ToList();

    // the commandant makes a second hufiec with a troop, so tests do not touch the seeded one
    private async Task<(HttpClient Komendant, int HufiecId, int TroopId)> OtherHufiecAsync()
    {
        var komendant = await TestApi.KomendantAsync(factory);
        var hufiec = await komendant.PostAsJsonAsync("/api/hufce", new { name = $"Hufiec {Guid.NewGuid():N}" });
        var hufiecId = (await hufiec.Content.ReadFromJsonAsync<IdBody>(TestApi.Json))!.Id;
        var troop = await komendant.PostAsJsonAsync("/api/troops", new { shortName = $"T {Guid.NewGuid():N}"[..20], hufiecId });
        return (komendant, hufiecId, (await troop.Content.ReadFromJsonAsync<IdBody>(TestApi.Json))!.Id);
    }

    private static async Task<(string Email, int Id)> CreateUserAsync(HttpClient komendant, string role, int? troopId, int? hufiecId)
    {
        var email = TestApi.UniqueEmail();
        var response = await komendant.PostAsJsonAsync("/api/users", new { email, displayName = role, password = Password, role, troopId, hufiecId });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (email, (await response.Content.ReadFromJsonAsync<IdBody>(TestApi.Json))!.Id);
    }

    [Fact]
    public async Task FailingObserver_SavesNothing()
    {
        var broken = factory.WithWebHostBuilder(builder =>
            builder.ConfigureTestServices(services => services.AddScoped<IWorkPlanStatusObserver, FailingObserver>()));
        var leader = await TestApi.LoginAsync(broken, "druzynowy@example.com", "dev-druzynowy");
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));

        var submit = await leader.PostAsync($"/api/workplans/{planId}/submit", null);

        Assert.Equal(HttpStatusCode.InternalServerError, submit.StatusCode);
        var plan = await leader.GetFromJsonAsync<StatusBody>($"/api/workplans/{planId}", TestApi.Json);
        Assert.Equal("Draft", plan!.Status);
        Assert.Empty((await leader.GetFromJsonAsync<List<VersionBody>>($"/api/workplans/{planId}/versions", TestApi.Json))!);
        Assert.Empty(await NotificationsAsync(await TestApi.KomendaAsync(factory), planId));
    }

    [Fact]
    public async Task Submit_TellsOnlyKomendaOfThePlanHufiec()
    {
        var (komendant, hufiecId, troopId) = await OtherHufiecAsync();
        var (leaderEmail, _) = await CreateUserAsync(komendant, "Druzynowy", troopId, null);
        var (komendaEmail, _) = await CreateUserAsync(komendant, "KomendaHufca", null, hufiecId);
        var leader = await TestApi.LoginAsync(factory, leaderEmail, Password);
        var planId = await TestApi.CreateSubmittedPlanAsync(leader, Day1, Day1.AddDays(2));

        var ownKomenda = await TestApi.LoginAsync(factory, komendaEmail, Password);
        var seededKomenda = await TestApi.KomendaAsync(factory);

        Assert.Single(await NotificationsAsync(ownKomenda, planId));
        Assert.Empty(await NotificationsAsync(seededKomenda, planId));
        Assert.Empty(await NotificationsAsync(komendant, planId));
    }

    [Fact]
    public async Task BlockedAccount_GetsNoNotification()
    {
        var (komendant, hufiecId, troopId) = await OtherHufiecAsync();
        var (leaderEmail, _) = await CreateUserAsync(komendant, "Druzynowy", troopId, null);
        var (komendaEmail, komendaId) = await CreateUserAsync(komendant, "KomendaHufca", null, hufiecId);
        await komendant.PatchAsJsonAsync($"/api/users/{komendaId}/active", new { isActive = false });
        var leader = await TestApi.LoginAsync(factory, leaderEmail, Password);

        var planId = await TestApi.CreateSubmittedPlanAsync(leader, Day1, Day1.AddDays(2));

        await komendant.PatchAsJsonAsync($"/api/users/{komendaId}/active", new { isActive = true });
        Assert.Empty(await NotificationsAsync(await TestApi.LoginAsync(factory, komendaEmail, Password), planId));
    }

    [Fact]
    public async Task RejectedChange_TellsNobody()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));
        var komenda = await TestApi.KomendaAsync(factory);

        var approve = await komenda.PostAsync($"/api/workplans/{planId}/approve", null);

        Assert.Equal(HttpStatusCode.Conflict, approve.StatusCode);
        Assert.Empty(await NotificationsAsync(leader, planId));
    }

    [Fact]
    public async Task AccountThatSentAPlan_CanOnlyBeBlocked()
    {
        var (komendant, _, troopId) = await OtherHufiecAsync();
        var (leaderEmail, leaderId) = await CreateUserAsync(komendant, "Druzynowy", troopId, null);
        await TestApi.CreateSubmittedPlanAsync(await TestApi.LoginAsync(factory, leaderEmail, Password), Day1, Day1.AddDays(2));

        var delete = await komendant.DeleteAsync($"/api/users/{leaderId}");

        Assert.Equal(HttpStatusCode.Conflict, delete.StatusCode);
    }
}
