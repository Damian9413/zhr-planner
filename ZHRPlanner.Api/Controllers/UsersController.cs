using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Dtos.Users;
using ZHRPlanner.Api.Mappings;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

// komenda and the commandant manage accounts, an account outside the scope is hidden like a plan (404)
[ApiController]
[Authorize(Roles = $"{AppRoles.KomendaHufca},{AppRoles.KomendantChoragwi}")]
[Route("api/users")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly AuthService _auth;

    public UsersController(AppDbContext context, AuthService auth)
    {
        _context = context;
        _auth = auth;
    }

    [HttpGet]
    public async Task<ActionResult<List<UserResponse>>> GetAll([FromQuery] bool unassigned = false)
    {
        var admin = CurrentUser.From(User);
        var users = _context.Users.AsQueryable();

        if (admin.Role == UserRole.KomendaHufca)
            users = users.Where(u =>
                u.HufiecId == admin.HufiecId
                || (u.Troop != null && u.Troop.HufiecId == admin.HufiecId)
                || (u.TroopId == null && u.HufiecId == null && u.Role == UserRole.Druzynowy));

        if (unassigned)
            users = users.Where(u => u.Role == UserRole.Druzynowy && u.TroopId == null);

        var list = await users.OrderBy(u => u.DisplayName).ThenBy(u => u.Email).ToListAsync();
        return Ok(list.Select(u => u.ToResponse()).ToList());
    }

    [HttpPost]
    public async Task<ActionResult<UserResponse>> Create(CreateUserRequest request)
    {
        var placeProblem = await PlaceProblemAsync(request.Role!.Value, request.TroopId, request.HufiecId);
        if (placeProblem is not null) return placeProblem;

        var user = await _auth.CreateUserAsync(request.Email, request.DisplayName, request.Password, request.Role.Value, request.TroopId, request.HufiecId);
        if (user is null)
            return ApiProblems.Of(StatusCodes.Status409Conflict, "An account with this email already exists");

        return CreatedAtAction(nameof(GetAll), user.ToResponse());
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<UserResponse>> Update(int id, UpdateUserRequest request)
    {
        var user = await FindManagedAsync(id);
        if (user is null) return NotFound();

        if (user.Id == CurrentUser.From(User).Id && user.Role != request.Role)
            return ApiProblems.Of(StatusCodes.Status409Conflict, "You cannot change your own role");

        var placeProblem = await PlaceProblemAsync(request.Role!.Value, request.TroopId, request.HufiecId);
        if (placeProblem is not null) return placeProblem;

        user.DisplayName = request.DisplayName.Trim();
        user.Role = request.Role.Value;
        user.TroopId = request.TroopId;
        user.HufiecId = request.HufiecId;
        await _context.SaveChangesAsync();

        return Ok(user.ToResponse());
    }

    [HttpPatch("{id:int}/active")]
    public async Task<ActionResult<UserResponse>> SetActive(int id, UserActiveRequest request)
    {
        var user = await FindManagedAsync(id);
        if (user is null) return NotFound();

        if (user.Id == CurrentUser.From(User).Id)
            return ApiProblems.Of(StatusCodes.Status409Conflict, "You cannot block your own account");

        user.IsActive = request.IsActive!.Value;
        await _context.SaveChangesAsync();

        return Ok(user.ToResponse());
    }

    // only an account without history goes away, an account with review notes can only be blocked
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var user = await FindManagedAsync(id);
        if (user is null) return NotFound();

        if (user.Id == CurrentUser.From(User).Id)
            return ApiProblems.Of(StatusCodes.Status409Conflict, "You cannot delete your own account");

        if (await _context.ReviewNotes.AnyAsync(n => n.CreatedByUserId == id)
            || await _context.WorkPlanSnapshots.AnyAsync(s => s.CreatedByUserId == id))
            return ApiProblems.Of(StatusCodes.Status409Conflict, "This account has plan history, block it instead");

        _context.Users.Remove(user);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private async Task<User?> FindManagedAsync(int id)
    {
        var admin = CurrentUser.From(User);
        var user = await _context.Users.Include(u => u.Troop).FirstOrDefaultAsync(u => u.Id == id);
        if (user is null)
            return null;

        var targetHufiecId = user.HufiecId ?? user.Troop?.HufiecId;
        return UserAdminRules.CanManage(admin.Role, admin.HufiecId, targetHufiecId) ? user : null;
    }

    // the role needs its own kind of place, and komenda places people only in its own hufiec
    private async Task<ActionResult?> PlaceProblemAsync(UserRole role, int? troopId, int? hufiecId)
    {
        if (!UserAdminRules.PlaceFitsRole(role, troopId, hufiecId))
        {
            ModelState.AddModelError(nameof(CreateUserRequest.Role), "A leader gets a troop, komenda gets a hufiec, the commandant gets neither.");
            return ValidationProblem();
        }

        int? placeHufiecId = hufiecId;
        if (troopId is not null)
        {
            var troop = await _context.Troops.FirstOrDefaultAsync(t => t.Id == troopId);
            if (troop is null)
            {
                ModelState.AddModelError(nameof(CreateUserRequest.TroopId), "Troop does not exist.");
                return ValidationProblem();
            }
            placeHufiecId = troop.HufiecId;
        }
        else if (hufiecId is not null && !await _context.Hufce.AnyAsync(h => h.Id == hufiecId))
        {
            ModelState.AddModelError(nameof(CreateUserRequest.HufiecId), "Hufiec does not exist.");
            return ValidationProblem();
        }

        var admin = CurrentUser.From(User);
        if (!UserAdminRules.CanPlaceIn(admin.Role, admin.HufiecId, placeHufiecId))
            return ApiProblems.Of(StatusCodes.Status403Forbidden, "You can place people only in your own hufiec");

        return null;
    }
}
