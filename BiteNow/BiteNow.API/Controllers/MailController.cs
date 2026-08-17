using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using MailKit.Net.Smtp;
using MimeKit;

namespace BiteNow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MailController : ControllerBase
{
    private readonly IConfiguration _configuration;

    public MailController(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    [HttpPost("send-contact")]
    public IActionResult SendContactEmail([FromBody] ContactDto dto)
    {
        // Fetch real credentials from Render environment variables / configuration
        string smtpEmail = _configuration["Smtp:Email"] ?? _configuration["Smtp__Email"];
        string smtpPassword = _configuration["Smtp:Password"] ?? _configuration["Smtp__Password"];

        if (string.IsNullOrEmpty(smtpEmail) || string.IsNullOrEmpty(smtpPassword))
        {
            return BadRequest(new { success = false, message = "Could not send email: Missing SMTP credentials in environment." });
        }

        try
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress("BiteNow Contact", smtpEmail));
            message.To.Add(new MailboxAddress("Gitesh Pawar", smtpEmail));
            message.Subject = $"New Contact Message from {dto.Name}";

            message.Body = new TextPart("plain")
            {
                Text = $"Name: {dto.Name}\nEmail: {dto.Email}\n\nMessage:\n{dto.Message}"
            };

            using (var client = new SmtpClient())
            {
                // Connect to Gmail SMTP server securely
                client.Connect("smtp.gmail.com", 587, false);
                // Authenticate using the real values fetched from configuration
                client.Authenticate(smtpEmail, smtpPassword);
                client.Send(message);
                client.Disconnect(true);
            }

            return Ok(new { success = true, message = "Email sent successfully!" });
        }
        catch (Exception ex)
        {
            return BadRequest(new { success = false, message = "Could not send email: " + ex.Message });
        }
    }
}

public class ContactDto 
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}
