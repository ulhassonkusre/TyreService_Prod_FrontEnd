# Mobile API Configuration

## Problem
When running the app on Android emulator or physical device, `localhost` doesn't point to your computer's backend - it points to the device itself.

## Solution

### For Android Emulator
The environment.mobile.ts is already configured to use `10.0.2.2:5207` which maps to your computer's localhost.

### For Physical Android Device
You need to use your computer's IP address:

1. **Find your computer's IP address:**
   ```bash
   ipconfig
   ```
   Look for "IPv4 Address" under your active network adapter (e.g., `192.168.1.100`)

2. **Update environment.mobile.ts:**
   ```typescript
   apiUrl: 'http://192.168.1.100:5207/api'
   ```

3. **Make sure your backend allows remote connections:**
   - Update `launchSettings.json` in your backend to bind to all interfaces (0.0.0.0) or your specific IP
   - Or add your IP to the allowed URLs

4. **Firewall:** Ensure port 5207 is allowed through Windows Firewall

## Quick Build Commands

```bash
# Build for mobile (uses environment.mobile.ts)
npm run mobile:android

# Build for web (uses environment.ts)
npm start
```

## Troubleshooting

### "Connection refused" or "Network error"
1. Make sure backend is running: `dotnet run` in backend project
2. Check the API URL in `src/environments/environment.mobile.ts`
3. For physical device, ensure both devices are on the same WiFi network

### CORS errors
Make sure your backend has CORS configured to allow requests from your app.
