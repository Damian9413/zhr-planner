using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ZHRPlanner.Api.Dtos.Auth;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AuthService _auth;

    public AuthController(AuthService auth)
    {
        _auth = auth;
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
}
