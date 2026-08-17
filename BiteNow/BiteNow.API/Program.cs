using BiteNow.API.Data;
using BiteNow.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    EnvironmentName = Environments.Production
});

// 1. Add Controllers & Fix JSON loops
builder.Services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
});

// 2. Database Context for Neon PostgreSQL
builder.Services.AddDbContext<BiteNowDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// 3. CORS Policy
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
        policy.SetIsOriginAllowed(_ => true)
              .AllowAnyHeader()
              .AllowAnyMethod());
});

// 4. Bind SMTP & Payment Gateway Settings from Render Environment Variables
// Ensure you have classes or configuration bindings for these in your project
builder.Services.Configure<SmtpSettings>(builder.Configuration.GetSection("Smtp"));
builder.Services.Configure<PaymentSettings>(builder.Configuration.GetSection("Razorpay"));

var app = builder.Build();

// 5. Middleware
app.UseCors("AllowReactApp");
app.MapControllers();

// 6. Database Migration & Seeding
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<BiteNowDbContext>();
    db.Database.Migrate();
    DbSeeder.Seed(db);
}

// 7. Start App on Render PORT
var port = Environment.GetEnvironmentVariable("PORT") ?? "8080";
app.Run($"http://0.0.0.0:{port}");
