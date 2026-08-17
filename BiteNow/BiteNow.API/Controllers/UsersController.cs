using BiteNow.API.Data;
using BiteNow.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Threading.Tasks;
using OtpNet;

namespace BiteNow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly BiteNowDbContext _context;

    public UsersController(BiteNowDbContext context)
    {
        _context = context;
    }

    // 1. Get Profile
    [HttpGet("{id}")]
    public async Task<IActionResult> GetProfile(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound();
        user.PasswordHash = ""; // Hide password hash for security
        return Ok(user);
    }

    // 2. Update Profile
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateProfile(int id, [FromBody] User updatedData)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound();

        user.Name = updatedData.Name;
        user.Address = updatedData.Address;
        user.Gender = updatedData.Gender;
        user.DateOfBirth = updatedData.DateOfBirth;
        
        await _context.SaveChangesAsync();
        user.PasswordHash = "";
        return Ok(user);
    }

    // 3. Change Password
    [HttpPut("{id}/password")]
    public async Task<IActionResult> ChangePassword(int id, [FromBody] string newPassword)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound();

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Password updated successfully" });
    }

    // 4. Submit Feedback
    [HttpPost("{id}/feedback")]
    public async Task<IActionResult> SubmitFeedback(int id, [FromBody] Feedback feedback)
    {
        feedback.CustomerId = id;
        _context.Feedbacks.Add(feedback);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Feedback submitted successfully" });
    }

    // 5. Admin: Get All Feedback
    [HttpGet("feedbacks")]
    public async Task<IActionResult> GetAllFeedbacks()
    {
        var feedbacks = await _context.Feedbacks.OrderByDescending(f => f.SubmittedAt).ToListAsync();
        return Ok(feedbacks);
    }

    [HttpPut("{id}/wallet/add")]
    public async Task<IActionResult> AddWalletFunds(int id, [FromBody] decimal amount)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound("User not found.");

        if (amount <= 0) return BadRequest("Invalid amount.");

        user.WalletBalance += amount;
        await _context.SaveChangesAsync();
        
        return Ok(user);
    }

    
    [HttpGet("{id}/2fa/setup")]
    public async Task<IActionResult> Setup2FA(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if(user == null) return NotFound("User not found.");

        // Generate a secure 20-byte secret
        var secretKey = KeyGeneration.GenerateRandomKey(20);
        var base32Secret = Base32Encoding.ToString(secretKey);

        // Save it to the user temporarily
        user.TwoFactorSecret = base32Secret;
        await _context.SaveChangesAsync();

        // Create the URI that Authenticator apps use to build the QR Code
        var qrCodeUri = $"otpauth://totp/BiteNow:{user.Email}?secret={base32Secret}&issuer=BiteNow";

        return Ok(new { secret = base32Secret, qrCodeUri = qrCodeUri });
    }

    [HttpPost("{id}/2fa/enable")]
    public async Task<IActionResult> Enable2FA(int id, [FromBody] string code)
    {
        var user = await _context.Users.FindAsync(id);
        if(user == null) return NotFound();

        var secretBytes = Base32Encoding.ToBytes(user.TwoFactorSecret);
        var totp = new Totp(secretBytes);

        // Check if the code matches the secret
        if(totp.VerifyTotp(code, out long timeWindow))
        {
            user.IsTwoFactorEnabled = true;
            await _context.SaveChangesAsync();
            return Ok(new { success = true });
        }
        
        return BadRequest("Invalid Code. Setup failed.");
    }
    
    [HttpPost("{id}/2fa/disable")]
    public async Task<IActionResult> Disable2FA(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if(user == null) return NotFound();

        user.IsTwoFactorEnabled = false;
        user.TwoFactorSecret = null;
        await _context.SaveChangesAsync();
        
        return Ok(new { success = true });
    }
}