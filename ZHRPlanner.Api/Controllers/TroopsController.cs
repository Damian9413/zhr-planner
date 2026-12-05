using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Dtos.Troops;
using ZHRPlanner.Api.Mappings;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class TroopsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly PlanAccess _access;

    public TroopsController(AppDbContext context, PlanAccess access)
    {
        _context = context;
        _access = access;
    }

    [HttpGet]
    public async Task<ActionResult<List<TroopResponse>>> GetAll()
    {
        var troops = await _access.VisibleTroops(CurrentUser.From(User)).ToListAsync();
        return Ok(troops.Select(t => t.ToResponse()).ToList());
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<TroopResponse>> GetById(int id)
    {
        var troop = await _access.VisibleTroops(CurrentUser.From(User))
            .FirstOrDefaultAsync(t => t.Id == id);
        if (troop is null)
            return NotFound();

        return Ok(troop.ToResponse());
    }

    [Authorize(Roles = $"{AppRoles.KomendaHufca},{AppRoles.KomendantChoragwi}")]
    [HttpPost]
    public async Task<ActionResult<TroopResponse>> Create(CreateTroopRequest request)
    {
        var user = CurrentUser.From(User);
        if (user.Role == UserRole.KomendaHufca && request.HufiecId != user.HufiecId)
            return ApiProblems.Of(StatusCodes.Status403Forbidden, "you can create troops only in your own hufiec");

        var hufiecExists = await _context.Hufce.AnyAsync(h => h.Id == request.HufiecId);
        if (!hufiecExists)
        {
            ModelState.AddModelError(nameof(request.HufiecId), "Hufiec does not exist.");
            return ValidationProblem();
        }

        var troop = new Troop
        {
            ShortName = request.ShortName,
            FullName = request.FullName,
            HufiecId = request.HufiecId!.Value
        };
        _context.Troops.Add(troop);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = troop.Id }, troop.ToResponse());
    }
}
