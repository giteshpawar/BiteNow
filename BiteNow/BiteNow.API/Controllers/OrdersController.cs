using BiteNow.API.Data;
using BiteNow.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading.Tasks;
using Razorpay.Api;

namespace BiteNow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly BiteNowDbContext _context;
    private readonly IConfiguration _configuration;

    public OrdersController(BiteNowDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    [HttpPost]
    public async Task<IActionResult> PlaceOrder([FromQuery] string paymentMethod, [FromBody] Order order)
    {
        var user = await _context.Users.FindAsync(order.CustomerId);
        if (user == null) return Unauthorized("User not found.");

        if (!user.Role.Equals("Customer", StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest("Access denied. Only Customer accounts can order.");
        }

        // ONLY deduct money if they specifically chose to Pay by Wallet
        if (paymentMethod == "Wallet")
        {
            if (user.WalletBalance < order.TotalAmount)
            {
                return BadRequest("Insufficient funds in your BiteNow Wallet.");
            }
            
            user.WalletBalance -= order.TotalAmount;
            _context.Users.Update(user);
        }

        order.Status = "Pending";
        _context.Orders.Add(order);
        
        await _context.SaveChangesAsync();
        return Ok(order);
    }

    [HttpGet("restaurant/{restaurantId}")]
    public async Task<IActionResult> GetRestaurantOrders(int restaurantId)
    {
        var orders = await _context.Orders
            .Include(o => o.Items)
            .Where(o => o.RestaurantId == restaurantId)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();
        return Ok(orders);
    }

    [HttpGet("customer/{customerId}")]
    public async Task<IActionResult> GetCustomerOrders(int customerId)
    {
        var orders = await _context.Orders
            .Include(o => o.Items)
            .Where(o => o.CustomerId == customerId)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();
        return Ok(orders);
    }

    [HttpGet("delivery/available")]
    public async Task<IActionResult> GetAvailableDeliveries()
    {
        var orders = await _context.Orders
            .Include(o => o.Items)
            .Where(o => o.Status == "Accepted" && o.DeliveryBoyId == null)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();
        return Ok(orders);
    }

    [HttpGet("delivery/boy/{deliveryBoyId}")]
    public async Task<IActionResult> GetDeliveryBoyOrders(int deliveryBoyId)
    {
        var orders = await _context.Orders
            .Include(o => o.Items)
            .Where(o => o.DeliveryBoyId == deliveryBoyId)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();
        return Ok(orders);
    }

    [HttpPut("{id}/assign-delivery")]
    public async Task<IActionResult> AssignDeliveryBoy(int id, [FromBody] DeliveryAssignDto dto)
    {
        var order = await _context.Orders.FindAsync(id);
        if (order == null) return NotFound("Order not found.");

        if (order.DeliveryBoyId != null)
            return BadRequest("This order has already been claimed.");

        order.DeliveryBoyId = dto.DeliveryBoyId;
        order.DeliveryBoyName = dto.DeliveryBoyName;
        order.Status = "OutForDelivery";
        
        await _context.SaveChangesAsync();
        return Ok(order);
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] string newStatus)
    {
        var order = await _context.Orders.FindAsync(id);
        if (order == null) return NotFound();

        order.Status = newStatus;
        await _context.SaveChangesAsync();
        return Ok(order);
    }

    // Submit Rating and Feedback for an Order
    [HttpPut("{id}/rate")]
    public async Task<IActionResult> RateOrder(int id, [FromBody] OrderRatingDto dto)
    {
        var order = await _context.Orders.FindAsync(id);
        if (order == null) return NotFound("Order not found.");

        order.RestaurantRating = dto.RestaurantRating;
        order.RestaurantFeedback = dto.RestaurantFeedback;
        order.DeliveryRating = dto.DeliveryRating;
        order.DeliveryFeedback = dto.DeliveryFeedback;

        await _context.SaveChangesAsync();
        return Ok(order);
    }

    [HttpPost("create-razorpay-order")]
    public IActionResult CreateRazorpayOrder([FromBody] decimal amount)
    {
        // Read the real keys from Render environment variables / configuration
        string key = _configuration["Razorpay:KeyId"] ?? _configuration["Razorpay__KeyId"];
        string secret = _configuration["Razorpay:KeySecret"] ?? _configuration["Razorpay__KeySecret"];

        if (string.IsNullOrEmpty(key) || string.IsNullOrEmpty(secret))
        {
            return BadRequest(new { success = false, message = "Could not open gateway: Missing Razorpay API keys in environment." });
        }

        try
        {
            RazorpayClient client = new RazorpayClient(key, secret);
            
            // Razorpay expects the amount in the smallest currency unit (Paise). So ₹100 = 10000 paise.
            Dictionary<string, object> options = new Dictionary<string, object>();
            options.Add("amount", (int)(amount * 100));
            options.Add("currency", "INR");
            options.Add("receipt", "receipt_" + Guid.NewGuid().ToString().Substring(0, 8));

            // Create the order on Razorpay's servers
            Razorpay.Api.Order order = client.Order.Create(options);
            
            // Return the Razorpay Order ID to the React frontend
            return Ok(new { orderId = order["id"].ToString() });
        }
        catch (Exception ex)
        {
            return BadRequest(new { success = false, message = "Could not open gateway: " + ex.Message });
        }
    }
}

public class DeliveryAssignDto
{
    public int DeliveryBoyId { get; set; }
    public string DeliveryBoyName { get; set; } = string.Empty;
}

public class OrderRatingDto
{
    public int RestaurantRating { get; set; }
    public string? RestaurantFeedback { get; set; }
    public int DeliveryRating { get; set; }
    public string? DeliveryFeedback { get; set; }
}
