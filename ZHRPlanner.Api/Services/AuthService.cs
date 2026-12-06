using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Dtos.Auth;

namespace ZHRPlanner.Api.Services;

public class AuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthService(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    public static string NormalizeEmail(string email)
    {
        return email.Trim().ToLowerInvariant();
    }

    // a blocked account gets the same answer as a wrong password, so nobody learns which accounts exist
    public async Task<LoginResponse?> LoginAsync(string email, string password)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == NormalizeEmail(email));

        if (user is null || !user.IsActive || !PasswordHasher.Verify(password, user.PasswordHash))
            return null;

        var minutes = int.Parse(_configuration["Jwt:ExpiresMinutes"] ?? "120");
        var expires = DateTime.UtcNow.AddMinutes(minutes);
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Role, user.Role.ToString())
        };

        if (user.TroopId is not null)
            claims.Add(new Claim("troopId", user.TroopId.Value.ToString()));

        if (user.HufiecId is not null)
            claims.Add(new Claim("hufiecId", user.HufiecId.Value.ToString()));

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: expires,
            signingCredentials: credentials);

        return new LoginResponse(new JwtSecurityTokenHandler().WriteToken(token), user.Role, expires);
    }

    // one place makes accounts, for self sign up and for komenda, null means the email is taken
    public async Task<User?> CreateUserAsync(string email, string displayName, string password, UserRole role, int? troopId, int? hufiecId)
    {
        var normalized = NormalizeEmail(email);
        if (await _context.Users.AnyAsync(u => u.Email == normalized))
            return null;

        var user = new User
        {
            Email = normalized,
            DisplayName = displayName.Trim(),
            PasswordHash = PasswordHasher.Hash(password),
            Role = role,
            TroopId = troopId,
            HufiecId = hufiecId,
            CreatedAt = DateTime.UtcNow
        };
        _context.Users.Add(user);
        await _context.SaveChangesAsync();
        return user;
    }

    // a new account is a leader without a troop, it sees no plans until komenda gives it a troop
    public Task<User?> RegisterAsync(RegisterRequest request)
    {
        return CreateUserAsync(request.Email, request.DisplayName, request.Password, UserRole.Druzynowy, null, null);
    }

    // false means the current password was wrong
    public async Task<bool> ChangePasswordAsync(int userId, string currentPassword, string newPassword)
    {
        var user = await _context.Users.FirstAsync(u => u.Id == userId);
        if (!PasswordHasher.Verify(currentPassword, user.PasswordHash))
            return false;

        user.PasswordHash = PasswordHasher.Hash(newPassword);
        await _context.SaveChangesAsync();
        return true;
    }
}
