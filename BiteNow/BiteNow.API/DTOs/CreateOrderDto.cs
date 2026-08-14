// DTOs/CreateOrderDto.cs
namespace BiteNow.API.DTOs;

public class CreateOrderDto
{
    public int RestaurantId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string DeliveryAddress { get; set; } = string.Empty;
    public List<CartItemDto> Items { get; set; } = new();
}

public class CartItemDto
{
    public int MenuItemId { get; set; }
    public int Quantity { get; set; }
}