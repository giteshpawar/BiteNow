using BiteNow.API.Data;
using BiteNow.API.DTOs;
using BiteNow.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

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
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto dto)
    {
        if (dto.Items == null || !dto.Items.Any())
            return BadRequest("Order must contain at least one item.");

        var itemIds = dto.Items.Select(i => i.MenuItemId).ToList();
        var menuItems = await _context.MenuItems
            .Where(m => itemIds.Contains(m.Id))
            .ToListAsync();

        var order = new Order
        {
            RestaurantId = dto.RestaurantId,
            CustomerName = dto.CustomerName,
            DeliveryAddress = dto.DeliveryAddress,
            CreatedAt = DateTime.UtcNow,
            Status = "Preparing"
        };

        decimal total = 0;
        foreach (var item in dto.Items)
        {
            var menuItem = menuItems.FirstOrDefault(m => m.Id == item.MenuItemId);
            if (menuItem == null) continue;

            total += menuItem.Price * item.Quantity;
            order.Items.Add(new OrderItem
            {
                MenuItemId = menuItem.Id,
                ItemName = menuItem.Name,
                Price = menuItem.Price,
                Quantity = item.Quantity
            });
        }

        order.TotalAmount = total + 2.50m; // Adding a fixed delivery charge

        _context.Orders.Add(order);
        await _context.SaveChangesAsync();

        return Ok(new { orderId = order.Id, total = order.TotalAmount, status = order.Status });
    }
}