using System;
using System.Collections.Generic;

public class Order
{
    // ... your existing properties ...
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public int RestaurantId { get; set; }
    public string RestaurantName { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public string DeliveryAddress { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = "Pending"; 
    public DateTime OrderDate { get; set; } = DateTime.UtcNow;
    public int? DeliveryBoyId { get; set; }
    public string? DeliveryBoyName { get; set; }

    // --- NEW: RATING & FEEDBACK FIELDS ---
    public int? RestaurantRating { get; set; }
    public string? RestaurantFeedback { get; set; }
    
    public int? DeliveryRating { get; set; }
    public string? DeliveryFeedback { get; set; }

    public List<OrderItem> Items { get; set; } = new();
}
public class OrderItem
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public int MenuItemId { get; set; }
    public string MenuItemName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal Price { get; set; }
}