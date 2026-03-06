@echo off
REM Start backend and prepare for mobile development
REM Usage: scripts\start-backend.bat

echo Starting TyreService Backend...
cd /d "%~dp0..\TyreServiceAPI_Prod\TyreService.API"
start "TyreService Backend" dotnet run

echo.
echo Backend is starting on http://localhost:5207
echo.
echo Wait for "Now listening on: http://localhost:5207" message
echo Then run: npm run mobile:android
