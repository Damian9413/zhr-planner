using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Dtos.Patrols;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Mappings;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/workplans/{workPlanId:int}/patrols")]
public class PatrolsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly PlanAccess _access;

    public PatrolsController(AppDbContext context, PlanAccess access)
    {
        _context = context;
        _access = access;
    }

    [HttpGet]
    public async Task<ActionResult<List<PatrolResponse>>> GetAll(int workPlanId)
    {
        var denied = await See(workPlanId);
        if (denied is not null)
            return denied;

        var patrols = await _context.Patrols
            .Where(p => p.WorkPlanId == workPlanId)
            .ToListAsync();

        return Ok(patrols.Select(p => p.ToResponse()).ToList());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<PatrolResponse>> GetById(int workPlanId, int id)
    {
        var denied = await See(workPlanId);
        if (denied is not null)
            return denied;

        var patrol = await FindOnPlanAsync(workPlanId, id);
        if (patrol is null)
            return NotFound();

        return Ok(patrol.ToResponse());
    }

    [HttpPost]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<PatrolResponse>> Create(int workPlanId, CreatePatrolRequest request)
    {
        var denied = await Edit(workPlanId);
        if (denied is not null)
            return denied;

        // same patrol name cannot repeat on one plan
        if (await NameTakenAsync(workPlanId, request.Name))
            return Conflict();

        var patrol = new Patrol
        {
            Name = request.Name,
            MemberCount = request.MemberCount!.Value,
            Notes = request.Notes,
            WorkPlanId = workPlanId
        };

        _context.Patrols.Add(patrol);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { workPlanId, id = patrol.Id },
            patrol.ToResponse());
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<PatrolResponse>> Update(int workPlanId, int id, UpdatePatrolRequest request)
    {
        var denied = await Edit(workPlanId);
        if (denied is not null)
            return denied;

        var patrol = await FindOnPlanAsync(workPlanId, id);
        if (patrol is null)
            return NotFound();

        if (await NameTakenAsync(workPlanId, request.Name, id))
            return Conflict();

        patrol.Name = request.Name;
        patrol.MemberCount = request.MemberCount!.Value;
        patrol.Notes = request.Notes;
        await _context.SaveChangesAsync();

        return Ok(patrol.ToResponse());
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<IActionResult> Delete(int workPlanId, int id)
    {
        var denied = await Edit(workPlanId);
        if (denied is not null)
            return denied;

        var patrol = await FindOnPlanAsync(workPlanId, id);
        if (patrol is null)
            return NotFound();

        _context.Patrols.Remove(patrol);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private async Task<ActionResult?> See(int workPlanId)
    {
        var permission = await _access.ForPlanAsync(CurrentUser.From(User), workPlanId);
        return PlanAccessResults.WhenReading(permission);
    }

    private async Task<ActionResult?> Edit(int workPlanId)
    {
        var permission = await _access.ForPlanAsync(CurrentUser.From(User), workPlanId);
        return PlanAccessResults.WhenWriting(permission);
    }

    private Task<Patrol?> FindOnPlanAsync(int workPlanId, int id)
    {
        return _context.Patrols
            .FirstOrDefaultAsync(p => p.Id == id && p.WorkPlanId == workPlanId);
    }

    private Task<bool> NameTakenAsync(int workPlanId, string name, int exceptId = 0)
    {
        return _context.Patrols.AnyAsync(p =>
            p.WorkPlanId == workPlanId &&
            p.Name == name &&
            p.Id != exceptId);
    }
}
