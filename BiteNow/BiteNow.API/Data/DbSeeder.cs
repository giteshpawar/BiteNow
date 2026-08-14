using BiteNow.API.Models;
using System.Collections.Generic;
using System.Linq;

namespace BiteNow.API.Data;

public static class DbSeeder
{
    public static void Seed(BiteNowDbContext dbContext)
    {
        if (!dbContext.Restaurants.Any())
        {
            dbContext.Restaurants.AddRange(
                new Restaurant
                {
                    Name = "Spice Garden Amravati",
                    Description = "Authentic Biryani, Curries, and Tandoori specialties",
                    ImageUrl = "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600",
                    IsOpen = true,
                    MenuItems = new List<MenuItem>
                    {
                        new MenuItem { 
                            Name = "Hyderabadi Chicken Biryani", 
                            Price = 250.00m, 
                            Category = "Main",
                            Description = "Slow-cooked fragrant basmati rice layered with marinated chicken, saffron, and rich authentic spices.",
                            ImageUrl = "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400"
                        },
                        new MenuItem { 
                            Name = "Paneer Butter Masala", 
                            Price = 220.00m, 
                            Category = "Main",
                            Description = "Soft cottage cheese cubes simmered in a velvety, creamy tomato and cashew gravy.",
                            ImageUrl = "https://images.unsplash.com/photo-1631452180519-c014fe946bc0?w=400"
                        },
                        new MenuItem { 
                            Name = "Garlic Butter Naan", 
                            Price = 45.00m, 
                            Category = "Breads",
                            Description = "Freshly baked flatbread from the tandoor, brushed with rich garlic butter.",
                            ImageUrl = "https://images.unsplash.com/photo-1626200419188-2cb6d95368a1?w=400"
                        }
                    }
                },
                new Restaurant
                {
                    Name = "Urban Burger Hub",
                    Description = "Gourmet smashed burgers, loaded fries, and craft shakes",
                    ImageUrl = "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600",
                    IsOpen = true,
                    MenuItems = new List<MenuItem>
                    {
                        new MenuItem { 
                            Name = "Double Smash Cheeseburger", 
                            Price = 149.00m, 
                            Category = "Burgers",
                            Description = "Two smashed beef patties, melted cheddar, caramelized onions, and house sauce on a brioche bun.",
                            ImageUrl = "https://images.unsplash.com/photo-1594212887879-c5a3b5c1955c?w=400"
                        },
                        new MenuItem { 
                            Name = "Peri Peri Loaded Fries", 
                            Price = 99.00m, 
                            Category = "Sides",
                            Description = "Crispy golden fries tossed in spicy peri peri seasoning, topped with jalapenos and cheese sauce.",
                            ImageUrl = "https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=400"
                        }
                    }
                }
            );
            dbContext.SaveChanges();
        }
    }
}