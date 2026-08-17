
using BiteNow.API.Data;
using BiteNow.API.DTOs;
using BiteNow.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using OtpNet;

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
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
        {
            return BadRequest("Email is already registered.");
        }

        var user = new User
        {
            Name = dto.Name,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = "Customer",
            TwoFactorSecret = null,
            IsTwoFactorEnabled = false
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Registration successful. Please sign in."
        });
    }

    [HttpPost("register-restaurant")]
    public async Task<IActionResult> RegisterRestaurant(RestaurantRegisterDto dto)
    {
        if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
        {
            return BadRequest("Email is already in use.");
        }

        var user = new User
        {
            Name = dto.OwnerName,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = "Restaurant",
            TwoFactorSecret = null,
            IsTwoFactorEnabled = false
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        var restaurant = new Restaurant
        {
            Name = dto.RestaurantName,
            Description = "New Partner Restaurant",
            IsOpen = true,
            OwnerId = user.Id
        };

        _context.Restaurants.Add(restaurant);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Restaurant account created successfully."
        });
    }

    [HttpPost("register-delivery")]
    public async Task<IActionResult> RegisterDeliveryBoy(RegisterDto dto)
    {
        if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
        {
            return BadRequest("Email is already in use.");
        }

        var user = new User
        {
            Name = dto.Name,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = "DeliveryBoy",
            TwoFactorSecret = null,
            IsTwoFactorEnabled = false
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Delivery account created successfully."
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == dto.Email);

        if (user == null || string.IsNullOrEmpty(user.PasswordHash))
        {
            return Unauthorized("Invalid email or password.");
        }

        bool isPasswordValid = false;

        try
        {
            isPasswordValid = BCrypt.Net.BCrypt.Verify(
                dto.Password,
                user.PasswordHash
            );
        }
        catch
        {
            isPasswordValid = user.PasswordHash == dto.Password;
        }

        if (!isPasswordValid)
        {
            return Unauthorized("Invalid email or password.");
        }

        if (user.IsTwoFactorEnabled)
        {
            if (string.IsNullOrEmpty(dto.TwoFactorCode))
            {
                return Ok(new
                {
                    requires2FA = true,
                    message = "Please enter your Authenticator code."
                });
            }

            if (string.IsNullOrEmpty(user.TwoFactorSecret))
            {
                return Unauthorized("2FA is not configured correctly.");
            }

            var secretBytes = Base32Encoding.ToBytes(user.TwoFactorSecret);
            var totp = new Totp(secretBytes);

            bool isValid = totp.VerifyTotp(
                dto.TwoFactorCode,
                out long timeWindowUsed,
                VerificationWindow.RfcSpecifiedNetworkDelay
            );

            if (!isValid)
            {
                return Unauthorized("Invalid 2FA code. Please try again.");
            }
        }

        var tokenHandler = new JwtSecurityTokenHandler();

        var key = Encoding.ASCII.GetBytes(
            "SuperSecretKeyForBiteNowPrototype2026!@#"
        );

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(
                new[]
                {
                    new Claim(
                        ClaimTypes.NameIdentifier,
                        user.Id.ToString()
                    ),
                    new Claim(
                        ClaimTypes.Role,
                        user.Role
                    )
                }
            ),
            Expires = DateTime.UtcNow.AddDays(7),
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(key),
                SecurityAlgorithms.HmacSha256Signature
            )
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);

        return Ok(new
        {
            Token = tokenHandler.WriteToken(token),
            Id = user.Id,
            Name = user.Name,
            Role = user.Role
        });
    }

    [HttpGet("{id}/2fa/setup")]
    public async Task<IActionResult> Setup2FA(int id)
    {
        var user = await _context.Users.FindAsync(id);

        if (user == null)
        {
            return NotFound("User not found.");
        }

        var secretKey = KeyGeneration.GenerateRandomKey(20);
        var base32Secret = Base32Encoding.ToString(secretKey);

        user.TwoFactorSecret = base32Secret;

        await _context.SaveChangesAsync();

        var qrCodeUri =
            $"otpauth://totp/BiteNow:{user.Email}?secret={base32Secret}&issuer=BiteNow";

        return Ok(new
        {
            secret = base32Secret,
            qrCodeUri = qrCodeUri
        });
    }

    [HttpPost("{id}/2fa/enable")]
    public async Task<IActionResult> Enable2FA(
        int id,
        [FromBody] string code)
    {
        var user = await _context.Users.FindAsync(id);

        if (user == null)
        {
            return NotFound();
        }

        if (string.IsNullOrEmpty(user.TwoFactorSecret))
        {
            return BadRequest("2FA setup has not been completed.");
        }

        var secretBytes = Base32Encoding.ToBytes(user.TwoFactorSecret);
        var totp = new Totp(secretBytes);

        if (totp.VerifyTotp(
            code,
            out long timeWindowUsed,
            VerificationWindow.RfcSpecifiedNetworkDelay))
        {
            user.IsTwoFactorEnabled = true;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                success = true
            });
        }

        return BadRequest("Invalid Code. Setup failed.");
    }

    [HttpPost("{id}/2fa/disable")]
    public async Task<IActionResult> Disable2FA(int id)
    {
        var user = await _context.Users.FindAsync(id);

        if (user == null)
        {
            return NotFound();
        }

        user.IsTwoFactorEnabled = false;
        user.TwoFactorSecret = null;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            success = true
        });
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword(
        [FromBody] ForgotPasswordDto dto)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == dto.Email);

        if (user == null)
        {
            return NotFound("User with this email not found.");
        }

        if (!user.IsTwoFactorEnabled ||
            string.IsNullOrEmpty(user.TwoFactorSecret))
        {
            return BadRequest(
                "2FA is not enabled for this account. Cannot reset via authenticator code."
            );
        }

        var secretBytes = Base32Encoding.ToBytes(
            user.TwoFactorSecret
        );

        var totp = new Totp(secretBytes);

        bool isValid = totp.VerifyTotp(
            dto.TwoFactorCode,
            out long timeWindowUsed,
            VerificationWindow.RfcSpecifiedNetworkDelay
        );

        if (!isValid)
        {
            return Unauthorized(
                "Invalid authenticator code. Please try again."
            );
        }

        user.PasswordHash =
            BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Password updated successfully!"
        });
    }

    public class ForgotPasswordDto
    {
        public string Email { get; set; } = string.Empty;

        public string TwoFactorCode { get; set; } = string.Empty;

        public string NewPassword { get; set; } = string.Empty;
    }
}

