
namespace BiteNow.API.Models;

public class MenuItem
{
    public int Id { get; set; }
    public int RestaurantId { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string Category { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public Restaurant? Restaurant { get; set; }
    // NEW FIELD: Tracks if the item is in stock
    public bool IsAvailable { get; set; } = true; 
}