namespace ZHRPlanner.Api.Domain.Enums;

public enum UserRole
{
    Druzynowy,
    KomendaHufca,
    KomendantChoragwi
}

public static class AppRoles
{
    public const string Druzynowy = nameof(UserRole.Druzynowy);
    public const string KomendaHufca = nameof(UserRole.KomendaHufca);
    public const string KomendantChoragwi = nameof(UserRole.KomendantChoragwi);
}
