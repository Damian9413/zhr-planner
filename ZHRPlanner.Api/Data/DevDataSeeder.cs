using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Data;

public static class DevDataSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        var hufiec = await db.Hufce.OrderBy(h => h.Id).FirstOrDefaultAsync();
        if (hufiec is null)
        {
            hufiec = new Hufiec { Name = "Hufiec przykladowy" };
            db.Hufce.Add(hufiec);
            await db.SaveChangesAsync();
        }

        var troop = await db.Troops.OrderBy(t => t.Id).FirstOrDefaultAsync();
        if (troop is null)
        {
            // sample troop so the leader can post a plan
            troop = new Troop
            {
                ShortName = "Drużyna przykładowa",
                HufiecId = hufiec.Id
            };
            db.Troops.Add(troop);
            await db.SaveChangesAsync();
        }

        if (!await db.Users.AnyAsync())
        {
            db.Users.AddRange(
                new User
                {
                    Email = "druzynowy@example.com",
                    PasswordHash = PasswordHasher.Hash("dev-druzynowy"),
                    Role = UserRole.Druzynowy,
                    TroopId = troop.Id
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
            return;
        }

        var leader = await db.Users.FirstOrDefaultAsync(u => u.Email == "druzynowy@example.com");
        if (leader is not null && leader.TroopId is null)
        {
            leader.TroopId = troop.Id;
            await db.SaveChangesAsync();
        }
    }
}
