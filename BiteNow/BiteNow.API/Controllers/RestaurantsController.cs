using BiteNow.API.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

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

    // GET: api/restaurants
    [HttpGet]
    public async Task<IActionResult> GetAllRestaurants()
    {
        var restaurants = await _context.Restaurants
            .Include(r => r.MenuItems) // Eagerly load the menu items
            .ToListAsync();
            
        return Ok(restaurants);
    }
}