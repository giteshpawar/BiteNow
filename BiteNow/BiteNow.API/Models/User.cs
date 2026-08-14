namespace BiteNow.API.Models;

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    
    // Roles could be: "Customer", "RestaurantOwner", "Driver"
    public string Role { get; set; } = "Customer"; 
}