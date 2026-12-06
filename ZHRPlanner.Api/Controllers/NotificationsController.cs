using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Dtos.Notifications;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

// only my own notifications; they are never deleted, only marked as read
[ApiController]
[Authorize]
[Route("api/notifications")]
public class NotificationsController : ControllerBase
{
    private const int ListLimit = 50;

    private readonly AppDbContext _context;

    public NotificationsController(AppDbContext context)
    {
        _context = context;
    }

    // the newest 50, the bell asks for them every minute
    [HttpGet]
    public async Task<ActionResult<List<NotificationResponse>>> GetMine()
    {
        var userId = CurrentUser.From(User).Id;

        var list = await _context.Notifications
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .ThenByDescending(n => n.Id)
            .Take(ListLimit)
            .Select(n => new NotificationResponse(n.Id, n.WorkPlanId, n.WorkPlan.Name, n.Status, n.CreatedAt, n.ReadAt))
            .ToListAsync();

        return Ok(list);
    }

    // a second call keeps the first read time, a notification of someone else is 404
    [HttpPatch("{id:int}/read")]
    public async Task<ActionResult<NotificationResponse>> MarkRead(int id)
    {
        var userId = CurrentUser.From(User).Id;
        var notification = await _context.Notifications
            .Include(n => n.WorkPlan)
            .FirstOrDefaultAsync(n => n.Id == id && n.UserId == userId);
        if (notification is null)
            return NotFound();

        notification.ReadAt ??= DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(new NotificationResponse(
            notification.Id, notification.WorkPlanId, notification.WorkPlan.Name, notification.Status, notification.CreatedAt, notification.ReadAt));
    }

    [HttpPost("read-all")]
    public async Task<IActionResult> MarkAllRead()
    {
        var userId = CurrentUser.From(User).Id;
        var now = DateTime.UtcNow;

        await _context.Notifications
            .Where(n => n.UserId == userId && n.ReadAt == null)
            .ExecuteUpdateAsync(set => set.SetProperty(n => n.ReadAt, now));

        return NoContent();
    }
}
