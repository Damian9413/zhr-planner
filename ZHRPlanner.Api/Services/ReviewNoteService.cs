using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Services;

public class ReviewNoteService
{
    private readonly AppDbContext _context;

    public ReviewNoteService(AppDbContext context)
    {
        _context = context;
    }

    // copy name and start cell so the note stays placed after a delete
    public async Task<ReviewNote?> AddToActivityAsync(int workPlanId, int activityId, int userId, string text)
    {
        var activity = await _context.Activities
            .FirstOrDefaultAsync(item => item.Id == activityId && item.WorkPlanId == workPlanId);
        if (activity is null)
            return null;

        return await SaveAsync(new ReviewNote
        {
            WorkPlanId = workPlanId,
            ActivityId = activity.Id,
            ActivityName = activity.Name,
            Date = activity.StartDate,
            Block = activity.StartBlock,
            Text = text,
            CreatedByUserId = userId
        });
    }

    // a cell note or a note for the whole plan
    public Task<ReviewNote> AddToPlanAsync(int workPlanId, int userId, string text, DateOnly? date, ScheduleBlock? block)
    {
        return SaveAsync(new ReviewNote
        {
            WorkPlanId = workPlanId,
            Date = date,
            Block = block,
            Text = text,
            CreatedByUserId = userId
        });
    }

    private async Task<ReviewNote> SaveAsync(ReviewNote note)
    {
        note.CreatedAt = DateTime.UtcNow;
        note.WorkPlanSnapshotId = await LatestSnapshotIdAsync(note.WorkPlanId);
        _context.ReviewNotes.Add(note);
        await _context.SaveChangesAsync();
        await _context.Entry(note).Reference(n => n.WorkPlanSnapshot).LoadAsync();
        return note;
    }

    // a note belongs to the version komenda is reading, that is the newest one
    private Task<int?> LatestSnapshotIdAsync(int workPlanId)
    {
        return _context.WorkPlanSnapshots
            .Where(s => s.WorkPlanId == workPlanId)
            .OrderByDescending(s => s.Version)
            .Select(s => (int?)s.Id)
            .FirstOrDefaultAsync();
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
            IsRoundComment = true,
            Text = string.IsNullOrWhiteSpace(comment) ? null : comment,
            RoundNumber = next,
            WorkPlanSnapshotId = await LatestSnapshotIdAsync(workPlanId),
            CreatedByUserId = userId,
            CreatedAt = DateTime.UtcNow
        });
    }

    // the leader answers an open note, the answer can change until the note is closed
    public Task<ReviewNoteAddressResult> ReplyAsync(int workPlanId, int noteId, string? reply)
    {
        return ChangeOpenNoteAsync(workPlanId, noteId, note =>
            note.AddressedNote = string.IsNullOrWhiteSpace(reply) ? null : reply);
    }

    // an empty close keeps the answer written before
    public Task<ReviewNoteAddressResult> AddressAsync(int workPlanId, int noteId, string? addressedNote)
    {
        return ChangeOpenNoteAsync(workPlanId, noteId, note =>
        {
            if (!string.IsNullOrWhiteSpace(addressedNote))
                note.AddressedNote = addressedNote;
            note.IsAddressed = true;
            note.AddressedAt = DateTime.UtcNow;
        });
    }

    private async Task<ReviewNoteAddressResult> ChangeOpenNoteAsync(int workPlanId, int noteId, Action<ReviewNote> change)
    {
        var note = await _context.ReviewNotes
            .Include(item => item.WorkPlanSnapshot)
            .FirstOrDefaultAsync(item => item.Id == noteId && item.WorkPlanId == workPlanId);
        if (note is null)
            return new ReviewNoteAddressResult(ReviewNoteAddressStatus.Missing, null);

        // the round comment heads the round and is not a task
        if (note.IsRoundComment)
            return new ReviewNoteAddressResult(ReviewNoteAddressStatus.RoundComment, note);

        if (note.IsAddressed)
            return new ReviewNoteAddressResult(ReviewNoteAddressStatus.AlreadyAddressed, note);

        change(note);
        await _context.SaveChangesAsync();
        return new ReviewNoteAddressResult(ReviewNoteAddressStatus.Saved, note);
    }

    public async Task<List<ReviewNote>> ListAsync(int workPlanId)
    {
        return await _context.ReviewNotes
            .Include(note => note.WorkPlanSnapshot)
            .Where(note => note.WorkPlanId == workPlanId)
            .OrderByDescending(note => note.RoundNumber == null)
            .ThenByDescending(note => note.RoundNumber)
            .ThenBy(note => note.CreatedAt)
            .ThenBy(note => note.Id)
            .ToListAsync();
    }
}
