using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

// one notification for every active person with the next move, never for the author
public class NotificationObserver : IWorkPlanStatusObserver
{
    private readonly AppDbContext _context;

    public NotificationObserver(AppDbContext context)
    {
        _context = context;
    }

    public async Task OnStatusChangedAsync(WorkPlanStatusChanged change)
    {
        if (NotificationRules.RecipientRole(change.To) is not { } role)
            return;

        var users = _context.Users.Where(u => u.IsActive && u.Role == role && u.Id != change.ChangedByUserId);

        // leaders of the plan troop or komenda of its hufiec
        users = role == UserRole.Druzynowy
            ? users.Where(u => u.TroopId == change.TroopId)
            : users.Where(u => u.HufiecId == change.HufiecId);

        var recipients = await users.Select(u => u.Id).ToListAsync();

        _context.Notifications.AddRange(recipients.Select(userId => new Notification
        {
            UserId = userId,
            WorkPlanId = change.WorkPlanId,
            Status = change.To,
            CreatedAt = change.ChangedAt
        }));
    }
}
