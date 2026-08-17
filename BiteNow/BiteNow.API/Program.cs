using BiteNow.API.Data;
using BiteNow.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    EnvironmentName = Environments.Production // Disables file-watching handles in production containers
});

// 1. Add Controllers & Fix the JSON infinite loop
builder.Services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
});

// 2. Register PostgreSQL Database Context for Neon
builder.Services.AddDbContext<BiteNowDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// 3. Configure CORS (Allows local development & production frontend)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
        policy.SetIsOriginAllowed(_ => true) // Allows requests from any frontend URL (Render, Vercel, Localhost)
              .AllowAnyHeader()
              .AllowAnyMethod());
});

// --- NO MORE BUILDER.SERVICES BELOW THIS LINE ---
var app = builder.Build();

// 4. Middleware Pipeline (Order matters)
app.UseCors("AllowReactApp");
app.MapControllers();

// 5. Seed the Database Automatically on Startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<BiteNowDbContext>();
    db.Database.Migrate(); // Ensures pending migrations are automatically applied on cloud boot
    DbSeeder.Seed(db);
}

// 6. Start the App (Binds to Render's dynamic PORT automatically)
var port = Environment.GetEnvironmentVariable("PORT") ?? "8080";
app.Run($"http://0.0.0.0:{port}");
