@echo off
echo =======================================================
echo Launching Blockchain Land Registry Platform...
echo =======================================================
start "Backend API (Port 5000)" cmd /k "cd backend && npm run dev"
start "Frontend Web (Port 5173)" cmd /k "cd frontend && npm run dev"
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Both services have launched in separate command windows.
