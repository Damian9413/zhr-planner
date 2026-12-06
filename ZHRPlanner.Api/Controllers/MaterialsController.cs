using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Domain.Rules;
using ZHRPlanner.Api.Dtos.Materials;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/workplans/{workPlanId:int}/materials")]
public class MaterialsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly PlanAccess _access;

    public MaterialsController(AppDbContext context, PlanAccess access)
    {
        _context = context;
        _access = access;
    }

    // the list has no file content, so it stays small
    [HttpGet]
    public async Task<ActionResult<List<MaterialResponse>>> GetAll(int workPlanId)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null) return denied;

        var materials = await _context.PlanMaterials
            .Where(m => m.WorkPlanId == workPlanId)
            .OrderByDescending(m => m.CreatedAt)
            .Select(m => new MaterialResponse(
                m.Id, m.Kind, m.Title, m.Text, m.Url, m.FileName, m.ContentType, m.SizeBytes, m.CreatedAt, m.WorkPlanId))
            .ToListAsync();

        return Ok(materials);
    }

    [HttpPost]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<MaterialResponse>> Create(int workPlanId, MaterialRequest request)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null) return denied;

        var material = new PlanMaterial
        {
            Kind = request.Kind!.Value,
            CreatedAt = DateTime.UtcNow,
            WorkPlanId = workPlanId
        };
        Fill(material, request);
        _context.PlanMaterials.Add(material);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAll), new { workPlanId }, ToResponse(material));
    }

    [HttpPost("files")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    [RequestSizeLimit(UploadedFiles.MaxRequestBytes)]
    [RequestFormLimits(MultipartBodyLengthLimit = UploadedFiles.MaxRequestBytes)]
    public async Task<ActionResult<MaterialResponse>> Upload(int workPlanId, IFormFile file, [FromForm] string? title)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null) return denied;

        var fileName = AttachmentRules.CleanName(file.FileName);
        var problem = UploadedFiles.NameOrSizeProblem(fileName, file.Length);
        if (problem is not null) return FileProblem(problem);

        var materialTitle = string.IsNullOrWhiteSpace(title) ? fileName : title.Trim();
        if (materialTitle.Length > AttachmentRules.MaxNameLength)
            return FileProblem($"The title must have up to {AttachmentRules.MaxNameLength} characters.");

        var fileCount = await _context.PlanMaterials.CountAsync(m => m.WorkPlanId == workPlanId && m.Kind == MaterialKind.File);
        if (!MaterialRules.HasRoomForFile(fileCount))
            return FileProblem($"A plan can have up to {MaterialRules.MaxFilesPerPlan} files.");

        var content = await UploadedFiles.ReadAsync(file);
        var contentType = MaterialRules.FileContentType(fileName, content);
        if (contentType is null)
            return FileProblem("Send a pdf, jpg or png file.");

        var material = new PlanMaterial
        {
            Kind = MaterialKind.File,
            Title = materialTitle,
            FileName = fileName,
            ContentType = contentType,
            SizeBytes = content.Length,
            Content = content,
            CreatedAt = DateTime.UtcNow,
            WorkPlanId = workPlanId
        };
        _context.PlanMaterials.Add(material);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(Download), new { workPlanId, id = material.Id }, ToResponse(material));
    }

    [HttpGet("{id:int}/file")]
    public async Task<IActionResult> Download(int workPlanId, int id)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null) return denied;

        var material = await FindAsync(workPlanId, id);
        if (material?.Content is null) return NotFound();

        return File(material.Content, material.ContentType!, material.FileName);
    }

    // a note stays a note and a link stays a link
    [HttpPut("{id:int}")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<MaterialResponse>> Update(int workPlanId, int id, MaterialRequest request)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null) return denied;

        var material = await FindAsync(workPlanId, id);
        if (material is null) return NotFound();

        if (material.Kind != request.Kind)
        {
            ModelState.AddModelError(nameof(MaterialRequest.Kind), "The kind cannot change.");
            return ValidationProblem();
        }

        Fill(material, request);
        await _context.SaveChangesAsync();

        return Ok(ToResponse(material));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<IActionResult> Delete(int workPlanId, int id)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null) return denied;

        var material = await FindAsync(workPlanId, id);
        if (material is null) return NotFound();

        _context.PlanMaterials.Remove(material);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // only the field of the kind is kept, the other one stays empty
    private static void Fill(PlanMaterial material, MaterialRequest request)
    {
        material.Title = request.Title;
        material.Text = material.Kind == MaterialKind.Note ? request.Text : null;
        material.Url = material.Kind == MaterialKind.Link ? request.Url : null;
    }

    private Task<PlanMaterial?> FindAsync(int workPlanId, int id)
    {
        return _context.PlanMaterials.FirstOrDefaultAsync(m => m.Id == id && m.WorkPlanId == workPlanId);
    }

    private static MaterialResponse ToResponse(PlanMaterial m)
    {
        return new MaterialResponse(m.Id, m.Kind, m.Title, m.Text, m.Url, m.FileName, m.ContentType, m.SizeBytes, m.CreatedAt, m.WorkPlanId);
    }

    // the key is the name of the form field
    private ActionResult FileProblem(string message)
    {
        ModelState.AddModelError("file", message);
        return ValidationProblem();
    }
}
