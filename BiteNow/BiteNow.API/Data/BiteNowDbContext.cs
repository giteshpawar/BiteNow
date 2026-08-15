using BiteNow.API.Models;
using Microsoft.EntityFrameworkCore;

namespace BiteNow.API.Data;

public class BiteNowDbContext : DbContext
{
    public BiteNowDbContext(DbContextOptions<BiteNowDbContext> options) : base(options) { }

    // These DbSets represent your actual tables in the database
    public DbSet<User> Users { get; set; }
    public DbSet<Restaurant> Restaurants { get; set; }
    public DbSet<MenuItem> MenuItems { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<OrderItem> OrderItems { get; set; }
    public DbSet<Feedback> Feedbacks { get; set; }
}