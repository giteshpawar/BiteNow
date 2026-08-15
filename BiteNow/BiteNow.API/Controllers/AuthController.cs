using BiteNow.API.Data;
using BiteNow.API.DTOs;
using BiteNow.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace BiteNow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly BiteNowDbContext _context;

    public AuthController(BiteNowDbContext context)
    {
        _context = context;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        if (await _context.Users.AnyAsync(u => u.Email == dto.Email)) return BadRequest("Email is already in use.");
        
        string assignedRole = (dto.Email.ToLower() == "admin@bitenow.com") ? "Admin" : "Customer";
        
        var user = new User { Name = dto.Name, Email = dto.Email, PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password), Role = assignedRole };
        _context.Users.Add(user);
        await _context.SaveChangesAsync();
        
        return Ok(new { message = "Registration successful" });
    }

    [HttpPost("register-restaurant")]
    public async Task<IActionResult> RegisterRestaurant(RestaurantRegisterDto dto)
    {
        if (await _context.Users.AnyAsync(u => u.Email == dto.Email)) return BadRequest("Email is already in use.");

        var user = new User { Name = dto.OwnerName, Email = dto.Email, PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password), Role = "Restaurant" };
        _context.Users.Add(user);
        await _context.SaveChangesAsync(); 

        var restaurant = new Restaurant { Name = dto.RestaurantName, Description = "New Partner Restaurant", IsOpen = true, OwnerId = user.Id };
        _context.Restaurants.Add(restaurant);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Restaurant partner account created successfully" });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
        if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash)) return Unauthorized("Invalid email or password.");

        var tokenHandler = new JwtSecurityTokenHandler();
        var key = Encoding.ASCII.GetBytes("SuperSecretKeyForBiteNowPrototype2026!@#"); 
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[] { new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()), new Claim(ClaimTypes.Role, user.Role) }),
            Expires = DateTime.UtcNow.AddDays(7),
            SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
        };

        return Ok(new { Token = tokenHandler.WriteToken(tokenHandler.CreateToken(tokenDescriptor)), Id = user.Id, Name = user.Name, Role = user.Role });
    }
    [HttpPost("register-delivery")]
public async Task<IActionResult> RegisterDeliveryBoy(RegisterDto dto)
{
    if (await _context.Users.AnyAsync(u => u.Email == dto.Email)) 
        return BadRequest("Email is already in use.");

    var user = new User 
    { 
        Name = dto.Name, 
        Email = dto.Email, 
        PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password), 
        Role = "DeliveryBoy" // Sets the role explicitly!
    };
    
    _context.Users.Add(user);
    await _context.SaveChangesAsync();
    
    return Ok(new { message = "Delivery partner account created successfully" });
}
}