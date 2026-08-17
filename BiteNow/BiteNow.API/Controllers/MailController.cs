using Microsoft.AspNetCore.Mvc;
using MailKit.Net.Smtp;
using MimeKit;

namespace BiteNow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MailController : ControllerBase
{
    [HttpPost("send-contact")]
    public IActionResult SendContactEmail([FromBody] ContactDto dto)
    {
        try
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress("BiteNow Contact", "giteshpawar2611@gmail.com"));
            message.To.Add(new MailboxAddress("Gitesh Pawar", "giteshpawar2611@gmail.com"));
            message.Subject = $"New Contact Message from {dto.Name}";

            message.Body = new TextPart("plain")
            {
                Text = $"Name: {dto.Name}\nEmail: {dto.Email}\n\nMessage:\n{dto.Message}"
            };

            using (var client = new SmtpClient())
            {
                // Connect to Gmail SMTP server securely
                client.Connect("smtp.gmail.com", 587, false);
                // Using your 16-character App Password
                client.Authenticate("Smtp__Email", "Smtp__Password");
                client.Send(message);
                client.Disconnect(true);
            }

            return Ok(new { message = "Email sent successfully!" });
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
}

public class ContactDto 
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}