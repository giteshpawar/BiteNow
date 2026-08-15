using BiteNow.API.Data;
using BiteNow.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;

namespace BiteNow.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RestaurantsController : ControllerBase
{
    private readonly BiteNowDbContext _context;

    public RestaurantsController(BiteNowDbContext context)
    {
        _context = context;
    }

    // 1. Get All Restaurants (for Home Page)
    [HttpGet]
    public async Task<IActionResult> GetAllRestaurants()
    {
        var restaurants = await _context.Restaurants.ToListAsync();
        return Ok(restaurants);
    }

    // 2. Get Single Restaurant by ID (for Menu Page)
    [HttpGet("{id}")]
    public async Task<IActionResult> GetRestaurantById(int id)
    {
        var restaurant = await _context.Restaurants
            .Include(r => r.MenuItems)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (restaurant == null) return NotFound("Restaurant not found.");
        return Ok(restaurant);
    }

    // 3. Get Logged-in Owner's Restaurant (for Dashboard)
    [HttpGet("my/{ownerId}")]
    public async Task<IActionResult> GetMyRestaurant(int ownerId)
    {
        var restaurant = await _context.Restaurants
            .Include(r => r.MenuItems)
            .FirstOrDefaultAsync(r => r.OwnerId == ownerId);
        return Ok(restaurant);
    }

    // 4. Publish / Add Menu Item
    [HttpPost("{id}/menu")]
    public async Task<IActionResult> AddMenuItem(int id, [FromBody] MenuItem item)
    {
        var restaurant = await _context.Restaurants.FindAsync(id);
        if (restaurant == null) return NotFound("Restaurant not found.");

        item.RestaurantId = id;
        _context.MenuItems.Add(item);
        await _context.SaveChangesAsync();

        return Ok(item);
    }

    // 5. Switch to Open / Closed Toggle
    [HttpPut("{id}/toggle-status")]
    public async Task<IActionResult> ToggleStatus(int id)
    {
        var restaurant = await _context.Restaurants.FindAsync(id);
        if (restaurant == null) return NotFound("Restaurant not found");

        restaurant.IsOpen = !restaurant.IsOpen;
        await _context.SaveChangesAsync();
        return Ok(restaurant);
    }

    // 6. Update Restaurant Profile (Settings)
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateRestaurant(int id, [FromBody] Restaurant updatedData)
    {
        var restaurant = await _context.Restaurants.FindAsync(id);
        if (restaurant == null) return NotFound("Restaurant not found.");

        restaurant.Name = updatedData.Name;
        restaurant.Cuisine = updatedData.Cuisine;
        restaurant.Address = updatedData.Address;
        restaurant.ImageUrl = updatedData.ImageUrl;

        await _context.SaveChangesAsync();
        return Ok(restaurant);
    }

    // 7. Delete Restaurant (Admin Panel)
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteRestaurant(int id)
    {
        var rest = await _context.Restaurants.FindAsync(id);
        if(rest == null) return NotFound();
        _context.Restaurants.Remove(rest);
        await _context.SaveChangesAsync();
        return Ok();
    }

    // Update Menu Item (Edit Details or Toggle Out-Of-Stock)
    [HttpPut("{restaurantId}/menu/{itemId}")]
    public async Task<IActionResult> UpdateMenuItem(int restaurantId, int itemId, [FromBody] MenuItem updatedItem)
    {
        var item = await _context.MenuItems.FirstOrDefaultAsync(m => m.Id == itemId && m.RestaurantId == restaurantId);
        if (item == null) return NotFound("Menu item not found.");

        item.Name = updatedItem.Name;
        item.Price = updatedItem.Price;
        item.Category = updatedItem.Category;
        item.Description = updatedItem.Description;
        item.ImageUrl = updatedItem.ImageUrl;
        item.IsAvailable = updatedItem.IsAvailable; // Updates the stock status

        await _context.SaveChangesAsync();
        return Ok(item);
    }
}