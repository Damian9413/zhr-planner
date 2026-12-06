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
                ShortName = "1 HDH Ogień",
                FullName = "1 Hrubieszowska Drużyna Harcerzy Ogień",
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
                    DisplayName = "Drużynowy",
                    CreatedAt = DateTime.UtcNow,
                    PasswordHash = PasswordHasher.Hash("dev-druzynowy"),
                    Role = UserRole.Druzynowy,
                    TroopId = troop.Id
                },
                new User
                {
                    Email = "komenda@example.com",
                    DisplayName = "Komenda hufca",
                    CreatedAt = DateTime.UtcNow,
                    PasswordHash = PasswordHasher.Hash("dev-komenda"),
                    Role = UserRole.KomendaHufca,
                    HufiecId = hufiec.Id
                },
                new User
                {
                    Email = "komendant@example.com",
                    DisplayName = "Komendant chorągwi",
                    CreatedAt = DateTime.UtcNow,
                    PasswordHash = PasswordHasher.Hash("dev-komendant"),
                    Role = UserRole.KomendantChoragwi
                });
            await db.SaveChangesAsync();
        }

        var leader = await db.Users.FirstOrDefaultAsync(u => u.Email == "druzynowy@example.com");
        if (leader is not null && leader.TroopId is null)
        {
            leader.TroopId = troop.Id;
            await db.SaveChangesAsync();
        }

        await RenameSampleTroopAsync(db, troop);
        await SeedSamplePlansAsync(db, troop);
    }

    // old dev databases still have the first sample name
    private static async Task RenameSampleTroopAsync(AppDbContext db, Troop troop)
    {
        if (troop.ShortName != "Drużyna przykładowa")
            return;

        troop.ShortName = "1 HDH Ogień";
        troop.FullName = "1 Hrubieszowska Drużyna Harcerzy Ogień";
        await db.SaveChangesAsync();
    }

    // one demo plan in each status for the list filters
    private static async Task SeedSamplePlansAsync(AppDbContext db, Troop troop)
    {
        if (await db.WorkPlans.AnyAsync())
            return;

        db.WorkPlans.AddRange(
            new WorkPlan
            {
                Name = "Zimowisko 2027",
                TripType = TripType.WinterCamp,
                Status = WorkPlanStatus.Submitted,
                StartDate = new DateOnly(2027, 1, 15),
                EndDate = new DateOnly(2027, 1, 22),
                Location = "Poronin",
                TroopId = troop.Id
            },
            new WorkPlan
            {
                Name = "Obóz letni „Bieszczady”",
                TripType = TripType.ScoutCamp,
                Status = WorkPlanStatus.Draft,
                StartDate = new DateOnly(2027, 7, 4),
                EndDate = new DateOnly(2027, 7, 21),
                Location = "Cisowiec",
                TroopId = troop.Id
            },
            new WorkPlan
            {
                Name = "Biwak wiosenny",
                TripType = TripType.WeekendCamp,
                Status = WorkPlanStatus.ChangesRequest,
                StartDate = new DateOnly(2027, 4, 17),
                EndDate = new DateOnly(2027, 4, 19),
                Location = "Dolina Będkowska",
                TroopId = troop.Id
            },
            new WorkPlan
            {
                Name = "Wyprawa w Tatry Zachodnie",
                TripType = TripType.Expedition,
                Status = WorkPlanStatus.Approved,
                StartDate = new DateOnly(2026, 9, 10),
                EndDate = new DateOnly(2026, 9, 14),
                Location = "Dolina Chochołowska",
                TroopId = troop.Id
            });
        await db.SaveChangesAsync();
    }
}
