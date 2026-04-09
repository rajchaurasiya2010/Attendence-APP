@echo off
echo Starting Company Attendance System for Mobile Access...

set /p IP="Enter your computer's IP address: "

echo.
echo Updating mobile configuration...
(
echo PORT=4000
echo REACT_APP_API_URL=http://%IP%:5000/api
) > frontend\.env

echo.
echo Starting Backend Server...
start "Backend" cmd /k "cd backend && npm start"

timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "Frontend" cmd /k "cd frontend && npm start"

echo.
echo Both servers are starting...
echo Backend: http://%IP%:5000
echo Frontend: http://%IP%:4000
echo.
echo Access from mobile: http://%IP%:4000
echo.
pause