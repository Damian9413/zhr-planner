using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;

namespace ZHRPlanner.Api.Services;

public class ReviewNoteService
{
    private readonly AppDbContext _context;

    public ReviewNoteService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<ReviewNote?> AddAsync(int workPlanId, int activityId, int userId, string text)
    {
        var activity = await _context.Activities
            .FirstOrDefaultAsync(item => item.Id == activityId && item.WorkPlanId == workPlanId);
        if (activity is null)
            return null;

        var note = new ReviewNote
        {
            WorkPlanId = workPlanId,
            ActivityId = activity.Id,
            ActivityName = activity.Name,
            Text = text,
            CreatedByUserId = userId,
            CreatedAt = DateTime.UtcNow
        };
        _context.ReviewNotes.Add(note);
        await _context.SaveChangesAsync();
        return note;
    }

    // open notes join the next round
    public async Task CloseRoundAsync(int workPlanId, int userId, string? comment)
    {
        var next = await _context.ReviewNotes
            .Where(note => note.WorkPlanId == workPlanId)
            .MaxAsync(note => (int?)note.RoundNumber) ?? 0;
        next += 1;

        var open = await _context.ReviewNotes
            .Where(note => note.WorkPlanId == workPlanId && note.RoundNumber == null)
            .ToListAsync();

        foreach (var note in open)
            note.RoundNumber = next;

        _context.ReviewNotes.Add(new ReviewNote
        {
            WorkPlanId = workPlanId,
            Text = string.IsNullOrWhiteSpace(comment) ? null : comment,
            RoundNumber = next,
            CreatedByUserId = userId,
            CreatedAt = DateTime.UtcNow
        });
    }

    public async Task<ReviewNoteAddressResult> AddressAsync(int workPlanId, int noteId, string? addressedNote)
    {
        var note = await _context.ReviewNotes
            .FirstOrDefaultAsync(item => item.Id == noteId && item.WorkPlanId == workPlanId);
        if (note is null)
            return new ReviewNoteAddressResult(ReviewNoteAddressStatus.Missing, null);

        if (note.IsAddressed)
            return new ReviewNoteAddressResult(ReviewNoteAddressStatus.AlreadyAddressed, note);

        note.IsAddressed = true;
        note.AddressedNote = string.IsNullOrWhiteSpace(addressedNote) ? null : addressedNote;
        note.AddressedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return new ReviewNoteAddressResult(ReviewNoteAddressStatus.Addressed, note);
    }

    public async Task<List<ReviewNote>> ListAsync(int workPlanId)
    {
        return await _context.ReviewNotes
            .Where(note => note.WorkPlanId == workPlanId)
            .OrderByDescending(note => note.RoundNumber == null)
            .ThenByDescending(note => note.RoundNumber)
            .ThenBy(note => note.CreatedAt)
            .ThenBy(note => note.Id)
            .ToListAsync();
    }
}
