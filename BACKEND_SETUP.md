# Backend Booking Controller Reference

Your Angular frontend is now configured to call the backend booking API.

## Required Backend Controller

Create this controller in your ASP.NET Core backend:

```csharp
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TyreService.Application.Interfaces;
using TyreService.Application.Models;

namespace TyreService.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BookingController : ControllerBase
{
    private readonly IBookingService _bookingService;

    public BookingController(IBookingService bookingService)
    {
        _bookingService = bookingService;
    }

    /// <summary>
    /// Create a new booking
    /// POST: api/booking
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<BookingResponse>> CreateBooking([FromBody] CreateBookingRequest request)
    {
        var result = await _bookingService.CreateBookingAsync(request);
        return Ok(result);
    }

    /// <summary>
    /// Get all bookings for current user
    /// GET: api/booking
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<BookingResponse>>> GetBookings()
    {
        var userId = User.FindFirst("userId")?.Value; // Adjust based on your JWT claims
        var result = await _bookingService.GetUserBookingsAsync(userId);
        return Ok(result);
    }

    /// <summary>
    /// Get booking by ID
    /// GET: api/booking/{id}
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<BookingResponse>> GetBookingById(int id)
    {
        var result = await _bookingService.GetBookingByIdAsync(id);
        if (result == null)
            return NotFound();
        
        return Ok(result);
    }

    /// <summary>
    /// Cancel a booking
    /// DELETE: api/booking/{id}
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> CancelBooking(int id)
    {
        await _bookingService.CancelBookingAsync(id);
        return NoContent();
    }
}
```

## Request/Response Models

```csharp
namespace TyreService.Application.Models;

public class CreateBookingRequest
{
    public string VehicleNumber { get; set; } = string.Empty;
    public string VehicleType { get; set; } = string.Empty;
    public int ServiceType { get; set; }
    public string PreferredDate { get; set; } = string.Empty;
    public string PreferredTime { get; set; } = string.Empty;
    public string PaymentMethod { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public string Latitude { get; set; } = string.Empty;
    public string Longitude { get; set; } = string.Empty;
}

public class BookingResponse
{
    public int Id { get; set; }
    public string VehicleNumber { get; set; } = string.Empty;
    public string VehicleType { get; set; } = string.Empty;
    public string ServiceType { get; set; } = string.Empty;
    public string PreferredDate { get; set; } = string.Empty;
    public string PreferredTime { get; set; } = string.Empty;
    public string PaymentMethod { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public string Latitude { get; set; } = string.Empty;
    public string Longitude { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
```

## appsettings.json Configuration

Make sure your backend has:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=TyreService;User=root;Password=yourpassword;"
  },
  "JwtSettings": {
    "Secret": "YourSuperSecretKeyThatIsAtLeast32CharactersLong!",
    "Issuer": "TyreServiceAPI",
    "Audience": "TyreServiceUI"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}
```

## Frontend Configuration

Update `src/environments/environment.ts` with your actual backend URL:

```typescript
export const environment = {
  production: false,
  apiUrl: 'https://localhost:7001/api' // Your backend API URL
};
```

## Running the Application

1. **Start Backend:**
   ```bash
   cd ../tyre-service-api  # Your backend path
   dotnet run
   ```

2. **Start Frontend:**
   ```bash
   npm start
   ```

3. Navigate to `http://localhost:4200`

## CORS Configuration

Your backend already has CORS configured with "AllowAll" policy. For production, consider restricting it:

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular",
        policy =>
        {
            policy.WithOrigins("http://localhost:4200", "https://your-production-domain.com")
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials(); // If using cookies/auth
        });
});
```
