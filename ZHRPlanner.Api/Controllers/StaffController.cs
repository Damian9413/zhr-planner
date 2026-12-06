using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Dtos.Staff;
using ZHRPlanner.Api.Mappings;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/workplans/{workPlanId:int}/staff")]
public class StaffController : ControllerBase
{
    private const string NameTakenDetail = "A staff member with this name is already on the plan";

    private readonly AppDbContext _context;
    private readonly PlanAccess _access;

    public StaffController(AppDbContext context, PlanAccess access)
    {
        _context = context;
        _access = access;
    }

    [HttpGet]
    public async Task<ActionResult<List<StaffMemberResponse>>> GetAll(int workPlanId)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null)
            return denied;

        var staff = await _context.StaffMembers
            .Where(s => s.WorkPlanId == workPlanId)
            .ToListAsync();

        // roles keep their order from the enum, then names
        return Ok(staff
            .OrderBy(s => s.Role)
            .ThenBy(s => s.Name)
            .Select(s => s.ToResponse())
            .ToList());
    }

    [HttpPost]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<StaffMemberResponse>> Create(int workPlanId, StaffMemberRequest request)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null)
            return denied;

        if (await NameTakenAsync(workPlanId, request.Name))
            return ApiProblems.Of(StatusCodes.Status409Conflict, NameTakenDetail);

        var member = new StaffMember
        {
            Name = request.Name,
            Role = request.Role!.Value,
            Color = request.Color!.Value,
            WorkPlanId = workPlanId
        };
        _context.StaffMembers.Add(member);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAll), new { workPlanId }, member.ToResponse());
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<StaffMemberResponse>> Update(int workPlanId, int id, StaffMemberRequest request)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null)
            return denied;

        var member = await FindOnPlanAsync(workPlanId, id);
        if (member is null)
            return NotFound();

        if (await NameTakenAsync(workPlanId, request.Name, id))
            return ApiProblems.Of(StatusCodes.Status409Conflict, NameTakenDetail);

        member.Name = request.Name;
        member.Role = request.Role!.Value;
        member.Color = request.Color!.Value;
        await _context.SaveChangesAsync();

        return Ok(member.ToResponse());
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<IActionResult> Delete(int workPlanId, int id)
    {
        var denied = await _access.Writing(User, workPlanId);
        if (denied is not null)
            return denied;

        var member = await FindOnPlanAsync(workPlanId, id);
        if (member is null)
            return NotFound();

        // activities and steps keep their text and lose only the person
        _context.StaffMembers.Remove(member);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private Task<StaffMember?> FindOnPlanAsync(int workPlanId, int id)
    {
        return _context.StaffMembers.FirstOrDefaultAsync(s => s.Id == id && s.WorkPlanId == workPlanId);
    }

    private Task<bool> NameTakenAsync(int workPlanId, string name, int exceptId = 0)
    {
        return _context.StaffMembers.AnyAsync(s => s.WorkPlanId == workPlanId && s.Name == name && s.Id != exceptId);
    }
}
