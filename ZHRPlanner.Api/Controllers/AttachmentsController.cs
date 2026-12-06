using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Domain.Rules;
using ZHRPlanner.Api.Dtos.Attachments;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/workplans/{workPlanId:int}/activities/{activityId:int}/attachments")]
public class AttachmentsController : ControllerBase
{
    // room for the multipart headers on top of the file
    private const int MaxRequestBytes = AttachmentRules.MaxBytes + 64 * 1024;

    private readonly AppDbContext _context;
    private readonly PlanAccess _access;

    public AttachmentsController(AppDbContext context, PlanAccess access)
    {
        _context = context;
        _access = access;
    }

    // the list has no file content, so it stays small
    [HttpGet]
    public async Task<ActionResult<List<AttachmentResponse>>> GetAll(int workPlanId, int activityId)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null) return denied;
        if (!await ActivityOnPlanAsync(workPlanId, activityId)) return NotFound();

        var attachments = await _context.ActivityAttachments
            .Where(a => a.ActivityId == activityId)
            .OrderBy(a => a.UploadedAt)
            .Select(a => new AttachmentResponse(a.Id, a.FileName, a.SizeBytes, a.UploadedAt, a.ActivityId))
            .ToListAsync();

        return Ok(attachments);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Download(int workPlanId, int activityId, int id)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null) return denied;

        var attachment = await FindOnPlanAsync(workPlanId, activityId, id);
        if (attachment is null) return NotFound();

        return File(attachment.Content, "application/pdf", attachment.FileName);
    }

    [HttpPost]
    [Authorize(Roles = AppRoles.Druzynowy)]
    [RequestSizeLimit(MaxRequestBytes)]
    [RequestFormLimits(MultipartBodyLengthLimit = MaxRequestBytes)]
    public async Task<ActionResult<AttachmentResponse>> Upload(int workPlanId, int activityId, IFormFile file)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null) return denied;
        if (!await ActivityOnPlanAsync(workPlanId, activityId)) return NotFound();

        var fileName = AttachmentRules.CleanName(file.FileName);
        if (!AttachmentRules.HasPdfName(fileName) || fileName.Length > AttachmentRules.MaxNameLength)
            return FileProblem($"Send a pdf file with a name up to {AttachmentRules.MaxNameLength} characters.");
        if (!AttachmentRules.FitsSize(file.Length))
            return FileProblem($"The file must have up to {AttachmentRules.MaxBytes / 1024 / 1024} MB.");

        var attachedCount = await _context.ActivityAttachments.CountAsync(a => a.ActivityId == activityId);
        if (!AttachmentRules.HasRoom(attachedCount))
            return FileProblem($"An activity can have up to {AttachmentRules.MaxPerActivity} files.");

        using var memory = new MemoryStream();
        await file.CopyToAsync(memory);
        var content = memory.ToArray();
        if (!AttachmentRules.LooksLikePdf(content))
            return FileProblem("The file is not a pdf.");

        var attachment = new ActivityAttachment
        {
            FileName = fileName,
            SizeBytes = content.Length,
            Content = content,
            UploadedAt = DateTime.UtcNow,
            ActivityId = activityId
        };
        _context.ActivityAttachments.Add(attachment);
        await _context.SaveChangesAsync();

        var response = new AttachmentResponse(attachment.Id, attachment.FileName, attachment.SizeBytes, attachment.UploadedAt, activityId);
        return CreatedAtAction(nameof(Download), new { workPlanId, activityId, id = attachment.Id }, response);
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<IActionResult> Delete(int workPlanId, int activityId, int id)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null) return denied;

        var attachment = await FindOnPlanAsync(workPlanId, activityId, id);
        if (attachment is null) return NotFound();

        _context.ActivityAttachments.Remove(attachment);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private Task<bool> ActivityOnPlanAsync(int workPlanId, int activityId)
    {
        return _context.Activities.AnyAsync(a => a.Id == activityId && a.WorkPlanId == workPlanId);
    }

    private Task<ActivityAttachment?> FindOnPlanAsync(int workPlanId, int activityId, int id)
    {
        return _context.ActivityAttachments.FirstOrDefaultAsync(a =>
            a.Id == id && a.ActivityId == activityId && a.Activity.WorkPlanId == workPlanId);
    }

    // the key is the name of the form field
    private ActionResult FileProblem(string message)
    {
        ModelState.AddModelError("file", message);
        return ValidationProblem();
    }
}
