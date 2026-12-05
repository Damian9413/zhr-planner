using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Dtos.Patrols;
using ZHRPlanner.Api.Mappings;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Route("api/workplans/{workPlanId:int}/patrols")]
public class PatrolsController : ControllerBase
{
    private readonly AppDbContext _context;

    public PatrolsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<List<PatrolResponse>>> GetAll(int workPlanId)
    {
        var workPlanExists = await _context.WorkPlans.AnyAsync(wp => wp.Id == workPlanId);
        if (!workPlanExists)
            return NotFound();

        var patrols = await _context.Patrols
            .Where(p => p.WorkPlanId == workPlanId)
            .ToListAsync();

        return Ok(patrols.Select(p => p.ToResponse()).ToList());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<PatrolResponse>> GetById(int workPlanId, int id)
    {
        var patrol = await FindOnPlanAsync(workPlanId, id);
        if (patrol is null)
            return NotFound();

        return Ok(patrol.ToResponse());
    }

    [HttpPost]
    public async Task<ActionResult<PatrolResponse>> Create(int workPlanId, CreatePatrolRequest request)
    {
        var workPlanExists = await _context.WorkPlans.AnyAsync(wp => wp.Id == workPlanId);
        if (!workPlanExists)
            return NotFound();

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
    public async Task<ActionResult<PatrolResponse>> Update(int workPlanId, int id, UpdatePatrolRequest request)
    {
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
    public async Task<IActionResult> Delete(int workPlanId, int id)
    {
        var patrol = await FindOnPlanAsync(workPlanId, id);
        if (patrol is null)
            return NotFound();

        _context.Patrols.Remove(patrol);
        await _context.SaveChangesAsync();

        return NoContent();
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
