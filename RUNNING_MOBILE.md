# Running TyreService on Web and Mobile

## Quick Start

### Web (Development)
```bash
npm start
```
Open `http://localhost:4200` in your browser.

### Android Mobile
**Prerequisite:** Backend must be running!
```bash
cd TyreServiceAPI_Prod
dotnet run
```

Then in another terminal:
```bash
npm run mobile:android
```
This builds the web assets (with mobile API config), syncs with Capacitor, and opens Android Studio. Click **Run** in Android Studio to deploy to an emulator or connected device.

### iOS Mobile (macOS only)
```bash
npm run mobile:ios
```
This builds, syncs, and opens Xcode. Select your simulator/device and run.

---

## Alternative: Using Helper Scripts

### Windows
```bash
scripts\mobile-build.bat android
scripts\mobile-build.bat ios
```

### Linux/Mac
```bash
./scripts/mobile-build.sh android
./scripts/mobile-build.sh ios
```

---

## Development Workflow

### Full Development Setup (Web + Mobile)

1. **Start the backend API** (in a new terminal):
   ```bash
   scripts\start-backend.bat
   ```
   Or manually:
   ```bash
   cd ..\TyreServiceAPI_Prod\TyreService.API
   dotnet run
   ```
   Wait for: `Now listening on: http://localhost:5207`

2. **Web development** (in another terminal):
   ```bash
   npm start
   ```
   Open `http://localhost:4200` in browser - auto-reloads on changes.

3. **Mobile development**:
   - Make code changes
   - Run: `npm run mobile:android`
   - In Android Studio, click **Run** (▶️)
   - The app will connect to your backend at `http://10.0.2.2:5207/api`

### Quick Mobile Test
If backend is already running:
```bash
npm run mobile:android
```
Then click **Run** in Android Studio.

---

## Commands Reference

| Command | Description |
|---------|-------------|
| `npm start` | Start web dev server |
| `npm run build` | Build production web assets |
| `npm run build:mobile` | Build with mobile API config |
| `npm run cap:sync` | Sync build with Capacitor |
| `npm run mobile:android` | Build + sync + open Android Studio |
| `npm run mobile:ios` | Build + sync + open Xcode |
| `npx cap open android` | Open Android Studio |
| `npx cap open ios` | Open Xcode |
| `scripts\start-backend.bat` | Start backend API (Windows) |

---

## Requirements

- **Android**: Android Studio with SDK
- **iOS**: macOS with Xcode (iOS development only)
- **Node.js**: v20+ (as specified in package.json)
- **Backend**: .NET 8+ for the API server
