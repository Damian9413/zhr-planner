using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Data;

public static class DevDataSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        if (await db.Users.AnyAsync())
            return;

        var hufiec = await db.Hufce.OrderBy(h => h.Id).FirstAsync();
        var troop = await db.Troops.OrderBy(t => t.Id).FirstOrDefaultAsync();

        db.Users.AddRange(
            new User
            {
                Email = "druzynowy@example.com",
                PasswordHash = PasswordHasher.Hash("dev-druzynowy"),
                Role = UserRole.Druzynowy,
                TroopId = troop?.Id
            },
            new User
            {
                Email = "komenda@example.com",
                PasswordHash = PasswordHasher.Hash("dev-komenda"),
                Role = UserRole.KomendaHufca,
                HufiecId = hufiec.Id
            },
            new User
            {
                Email = "komendant@example.com",
                PasswordHash = PasswordHasher.Hash("dev-komendant"),
                Role = UserRole.KomendantChoragwi
            });

        await db.SaveChangesAsync();
    }
}
