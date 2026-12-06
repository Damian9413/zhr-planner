using System.Net;
using System.Net.Http.Json;

namespace ZHRPlanner.Api.IntegrationTests;

public record UserBody(int Id, string Email, string DisplayName, string? Nickname, string Role, int? TroopId, int? HufiecId, bool IsActive);
public record TroopBody(int Id, int HufiecId);

[Collection("api")]
public class AccountApiTests(ApiFactory factory)
{
    private static readonly DateOnly Day1 = new(2028, 3, 6);
    private const string Password = "sekretne-haslo";

    private async Task<(string Email, int Id)> RegisterAsync()
    {
        var email = TestApi.UniqueEmail();
        var response = await factory.CreateClient().PostAsJsonAsync("/api/auth/register", new { email, displayName = "Nowy druh", password = Password });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (email, (await response.Content.ReadFromJsonAsync<UserBody>(TestApi.Json))!.Id);
    }

    [Fact]
    public async Task NewAccount_SeesPlansOnlyAfterKomendaGivesItATroop()
    {
        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreatePlanAsync(leader, Day1, Day1.AddDays(2));
        var (email, id) = await RegisterAsync();

        var before = await TestApi.LoginAsync(factory, email, Password);
        Assert.Equal(HttpStatusCode.NotFound, (await before.GetAsync($"/api/workplans/{planId}")).StatusCode);

        var komenda = await TestApi.KomendaAsync(factory);
        var waiting = await komenda.GetFromJsonAsync<List<UserBody>>("/api/users?unassigned=true", TestApi.Json);
        Assert.Contains(waiting!, user => user.Id == id);

        var troop = (await komenda.GetFromJsonAsync<List<TroopBody>>("/api/troops", TestApi.Json))![0];
        var assign = await komenda.PutAsJsonAsync($"/api/users/{id}", new { displayName = "Nowy druh", role = "Druzynowy", troopId = troop.Id });
        Assert.Equal(HttpStatusCode.OK, assign.StatusCode);

        var after = await TestApi.LoginAsync(factory, email, Password);
        Assert.Equal(HttpStatusCode.OK, (await after.GetAsync($"/api/workplans/{planId}")).StatusCode);
    }

    [Fact]
    public async Task Register_TakenEmail_Returns409()
    {
        var response = await factory.CreateClient().PostAsJsonAsync("/api/auth/register", new { email = "KOMENDA@example.com ", displayName = "Ktoś", password = Password });

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task BlockedAccount_CannotLogIn()
    {
        var komenda = await TestApi.KomendaAsync(factory);
        var (email, id) = await RegisterAsync();

        var block = await komenda.PatchAsJsonAsync($"/api/users/{id}/active", new { isActive = false });
        var login = await factory.CreateClient().PostAsJsonAsync("/api/auth/login", new { email, password = Password });

        Assert.Equal(HttpStatusCode.OK, block.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, login.StatusCode);
    }

    [Fact]
    public async Task Delete_OnlyAnAccountWithoutHistory()
    {
        var komendant = await TestApi.KomendantAsync(factory);
        var komenda = await TestApi.KomendaAsync(factory);
        var hufiecId = (await komenda.GetFromJsonAsync<List<TroopBody>>("/api/troops", TestApi.Json))![0].HufiecId;
        var reviewerEmail = TestApi.UniqueEmail();
        var created = await komendant.PostAsJsonAsync("/api/users", new { email = reviewerEmail, displayName = "Druga komenda", password = Password, role = "KomendaHufca", hufiecId });
        var reviewerId = (await created.Content.ReadFromJsonAsync<UserBody>(TestApi.Json))!.Id;

        var leader = await TestApi.LeaderAsync(factory);
        var planId = await TestApi.CreateSubmittedPlanAsync(leader, Day1, Day1.AddDays(2));
        var reviewer = await TestApi.LoginAsync(factory, reviewerEmail, Password);
        Assert.Equal(HttpStatusCode.Created, (await reviewer.PostAsJsonAsync($"/api/workplans/{planId}/notes", new { text = "Brakuje apelu" })).StatusCode);

        var (_, freshId) = await RegisterAsync();

        Assert.Equal(HttpStatusCode.Conflict, (await komendant.DeleteAsync($"/api/users/{reviewerId}")).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await komendant.DeleteAsync($"/api/users/{freshId}")).StatusCode);
    }

    [Fact]
    public async Task Komenda_CannotPlaceSomeoneInAnotherHufiec()
    {
        var komendant = await TestApi.KomendantAsync(factory);
        var hufiec = await komendant.PostAsJsonAsync("/api/hufce", new { name = $"Hufiec {Guid.NewGuid():N}" });
        var otherHufiecId = (await hufiec.Content.ReadFromJsonAsync<IdBody>(TestApi.Json))!.Id;
        var komenda = await TestApi.KomendaAsync(factory);

        var response = await komenda.PostAsJsonAsync("/api/users", new { email = TestApi.UniqueEmail(), displayName = "Obcy", password = Password, role = "KomendaHufca", hufiecId = otherHufiecId });

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Leader_CannotManageUsers()
    {
        var leader = await TestApi.LeaderAsync(factory);

        Assert.Equal(HttpStatusCode.Forbidden, (await leader.GetAsync("/api/users")).StatusCode);
    }

    [Fact]
    public async Task Profile_AndPasswordChange()
    {
        var (email, _) = await RegisterAsync();
        var user = await TestApi.LoginAsync(factory, email, Password);

        var profile = await user.PutAsJsonAsync("/api/auth/me", new { displayName = "Jan Kowalski", nickname = "Wilk" });
        Assert.Equal("Wilk", (await profile.Content.ReadFromJsonAsync<UserBody>(TestApi.Json))!.Nickname);

        var wrong = await user.PostAsJsonAsync("/api/auth/change-password", new { currentPassword = "zle-haslo", newPassword = "nowe-haslo-123" });
        Assert.Equal(HttpStatusCode.BadRequest, wrong.StatusCode);
        Assert.Contains("CurrentPassword", await TestApi.ErrorKeysAsync(wrong));

        var changed = await user.PostAsJsonAsync("/api/auth/change-password", new { currentPassword = Password, newPassword = "nowe-haslo-123" });
        Assert.Equal(HttpStatusCode.NoContent, changed.StatusCode);
        await TestApi.LoginAsync(factory, email, "nowe-haslo-123");
    }
}
