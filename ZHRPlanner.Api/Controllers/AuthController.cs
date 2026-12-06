using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Dtos.Auth;
using ZHRPlanner.Api.Dtos.Users;
using ZHRPlanner.Api.Mappings;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AuthService _auth;
    private readonly AppDbContext _context;

    public AuthController(AuthService auth, AppDbContext context)
    {
        _auth = auth;
        _context = context;
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request)
    {
        var response = await _auth.LoginAsync(request.Email, request.Password);
        if (response is null)
            return Unauthorized();

        return Ok(response);
    }

    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<ActionResult<UserResponse>> Register(RegisterRequest request)
    {
        var user = await _auth.RegisterAsync(request);
        if (user is null)
            return ApiProblems.Of(StatusCodes.Status409Conflict, "An account with this email already exists");

        return CreatedAtAction(nameof(Me), user.ToResponse());
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserResponse>> Me()
    {
        var user = await _context.Users.FirstAsync(u => u.Id == CurrentUser.From(User).Id);
        return Ok(user.ToResponse());
    }

    [Authorize]
    [HttpPut("me")]
    public async Task<ActionResult<UserResponse>> UpdateMe(UpdateProfileRequest request)
    {
        var user = await _context.Users.FirstAsync(u => u.Id == CurrentUser.From(User).Id);
        user.DisplayName = request.DisplayName.Trim();
        user.Nickname = string.IsNullOrWhiteSpace(request.Nickname) ? null : request.Nickname.Trim();
        await _context.SaveChangesAsync();

        return Ok(user.ToResponse());
    }

    [Authorize]
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword(ChangePasswordRequest request)
    {
        var changed = await _auth.ChangePasswordAsync(CurrentUser.From(User).Id, request.CurrentPassword, request.NewPassword);
        if (!changed)
        {
            ModelState.AddModelError(nameof(ChangePasswordRequest.CurrentPassword), "The current password is wrong.");
            return ValidationProblem();
        }

        return NoContent();
    }
}
