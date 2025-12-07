@echo off
REM Quick start script for n8n on Windows

echo ====================================
echo Starting LAWW n8n Workflow Instance
echo ====================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Docker is not running!
    echo Please start Docker Desktop and try again.
    pause
    exit /b 1
)

echo Docker is running...
echo.

REM Start n8n using docker-compose
echo Starting n8n container...
docker-compose up -d

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ====================================
    echo n8n started successfully!
    echo ====================================
    echo.
    echo Access n8n at: http://localhost:5678
    echo.
    echo Login credentials:
    echo   Username: admin
    echo   Password: laww-admin-2025
    echo.
    echo Webhook endpoints will be available at:
    echo   http://localhost:5678/webhook/{endpoint-name}
    echo.
    echo Next steps:
    echo   1. Open http://localhost:5678 in your browser
    echo   2. Import workflow JSON files from n8n-workflows/ folder
    echo   3. Configure API credentials (Claude, Firebase)
    echo   4. Activate workflows
    echo.
    echo To stop n8n, run: docker-compose down
    echo.
) else (
    echo.
    echo ERROR: Failed to start n8n
    echo Check Docker logs: docker logs laww-n8n
    echo.
)

pause
