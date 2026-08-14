using System.Collections.Generic;

namespace BiteNow.API.Models;

public class Restaurant
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsOpen { get; set; }
    
    // Ensure the <MenuItem> brackets are perfectly typed here
    public List<MenuItem> MenuItems { get; set; } = new();
}