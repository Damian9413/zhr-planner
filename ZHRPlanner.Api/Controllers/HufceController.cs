using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Dtos.Hufce;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/hufce")]
public class HufceController : ControllerBase
{
    private readonly AppDbContext _context;

    public HufceController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<List<HufiecResponse>>> GetAll()
    {
        var user = CurrentUser.From(User);
        var query = _context.Hufce.AsQueryable();

        if (user.Role == UserRole.KomendaHufca)
            query = query.Where(h => h.Id == user.HufiecId);

        if (user.Role == UserRole.Druzynowy)
        {
            var hufiecId = await _context.Troops
                .Where(t => t.Id == user.TroopId)
                .Select(t => (int?)t.HufiecId)
                .FirstOrDefaultAsync();
            query = query.Where(h => h.Id == hufiecId);
        }

        var hufce = await query
            .OrderBy(h => h.Name)
            .Select(h => new HufiecResponse(h.Id, h.Name))
            .ToListAsync();

        return Ok(hufce);
    }

    [Authorize(Roles = AppRoles.KomendantChoragwi)]
    [HttpPost]
    public async Task<ActionResult<HufiecResponse>> Create(CreateHufiecRequest request)
    {
        var hufiec = new Hufiec { Name = request.Name };
        _context.Hufce.Add(hufiec);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAll), new HufiecResponse(hufiec.Id, hufiec.Name));
    }
}
