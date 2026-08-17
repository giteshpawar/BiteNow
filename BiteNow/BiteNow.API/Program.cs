using BiteNow.API.Data;
using BiteNow.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    EnvironmentName = Environments.Production // This completely disables file-watching handles in production
});
// 1. Add Controllers & Fix the JSON infinite loop
builder.Services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
});

// Replace the old UseInMemoryDatabase line with this:
// Find where your DbContext is registered (usually looks like builder.Services.AddDbContext<BiteNowDbContext>...)
builder.Services.AddDbContext<BiteNowDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));
// 3. Configure CORS for React
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

// --- NO MORE BUILDER.SERVICES BELOW THIS LINE ---
var app = builder.Build();

// 4. Middleware Pipeline (Order matters here too)
app.UseCors("AllowReactApp");
app.MapControllers();

// 5. Seed the Database
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<BiteNowDbContext>();
    DbSeeder.Seed(db);
}

// 6. Start the App
app.Run();
