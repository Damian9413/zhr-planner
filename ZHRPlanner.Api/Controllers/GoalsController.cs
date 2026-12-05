using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Dtos.Goals;
using ZHRPlanner.Api.Mappings;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/workplans/{workPlanId:int}/goals")]
public class GoalsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly PlanAccess _access;

    public GoalsController(AppDbContext context, PlanAccess access)
    {
        _context = context;
        _access = access;
    }

    [HttpGet]
    public async Task<ActionResult<List<GoalResponse>>> GetAll(int workPlanId)
    {
        var denied = await See(workPlanId);
        if (denied is not null) return denied;

        var goals = await _context.Goals
            .Where(g => g.WorkPlanId == workPlanId)
            .ToListAsync();

        return Ok(goals.Select(g => g.ToResponse()).ToList());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<GoalResponse>> GetById(int workPlanId, int id)
    {
        var denied = await See(workPlanId);
        if (denied is not null) return denied;

        var goal = await _context.Goals
            .FirstOrDefaultAsync(g => g.Id == id && g.WorkPlanId == workPlanId);
        if (goal is null) return NotFound();

        return Ok(goal.ToResponse());
    }

    [HttpPost]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<GoalResponse>> Create(int workPlanId, CreateGoalRequest request)
    {
        var denied = await Edit(workPlanId);
        if (denied is not null) return denied;

        var goal = new Goal
        {
            Name = request.Name,
            Category = request.Category!.Value,
            Description = request.Description,
            WorkPlanId = workPlanId
        };

        _context.Goals.Add(goal);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { workPlanId, id = goal.Id }, goal.ToResponse());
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
}