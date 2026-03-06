@echo off
REM Mobile Build & Sync Helper Script (Windows)
REM Usage: scripts\mobile-build.bat [android|ios]

SET PLATFORM=%1
IF "%PLATFORM%"=="" SET PLATFORM=android

echo Building web assets...
CALL npm run build
IF ERRORLEVEL 1 (
  echo Build failed!
  EXIT /B 1
)

echo Syncing with Capacitor...
CALL npm run cap:sync
IF ERRORLEVEL 1 (
  echo Sync failed!
  EXIT /B 1
)

echo Opening %PLATFORM% project...
CALL npx cap open %PLATFORM%

echo Done! Build and run from your IDE.
