using BiteNow.API.Data;
using BiteNow.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace BiteNow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly BiteNowDbContext _context;

    public OrdersController(BiteNowDbContext context)
    {
        _context = context;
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
}

// Add this at the very bottom of your OrdersController.cs file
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