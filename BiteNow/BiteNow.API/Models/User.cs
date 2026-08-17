using System;

namespace BiteNow.API.Models;

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty; // "Customer", "Restaurant", "Admin", "DeliveryBoy"

    // NEW PROFILE FIELDS
    public string? Address { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    
    // WALLET BALANCE
    public decimal WalletBalance { get; set; } = 0; // Giving new users ₹500 as a welcome bonus!
    // ... existing properties
    public string? TwoFactorSecret { get; set; }
    public bool IsTwoFactorEnabled { get; set; }
}