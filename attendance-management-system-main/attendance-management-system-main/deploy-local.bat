@echo off
echo ========================================
echo Attendance System - Local Network Deploy
echo ========================================
echo.

echo Finding your IP address...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set IP=%%a
    goto :found
)
:found
set IP=%IP:~1%
echo Your IP: %IP%
echo.

echo Step 1: Building Frontend...
cd frontend
call npm run build
cd ..

echo.
echo Step 2: Starting Backend...
cd backend
echo.
echo ========================================
echo Backend running on: http://%IP%:5000
echo Access app from any device on WiFi at:
echo http://%IP%:3000
echo ========================================
echo.
call npm start
