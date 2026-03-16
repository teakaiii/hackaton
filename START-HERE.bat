@echo off
echo ConcernTrack - Student Concern Tracking System
echo ============================================
echo.

REM Check if Node.js is installed
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH!
    echo Please install Node.js from https://nodejs.org/
    echo Download and install the LTS version, then run this script again.
    pause
    exit /b 1
)

echo Node.js is found!
echo.

REM Check if npm is available
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm is not installed or not in PATH!
    echo Please install npm (comes with Node.js) and try again.
    pause
    exit /b 1
)

echo npm is available!
echo.

REM Install dependencies
echo Installing dependencies...
npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies!
    echo Check if Node.js and npm are properly installed.
    pause
    exit /b 1
)

echo.
echo Dependencies installed successfully!
echo.

REM Start server
echo Starting ConcernTrack server...
echo.
echo The application will open in your default browser.
echo If it doesn't open automatically, navigate to: http://localhost:3000
echo.
echo Demo credentials:
echo   Student: student@demo.com / password123
echo   Admin: admin@demo.com / admin123
echo.
echo Press Ctrl+C to stop the server
echo.

npm start

pause
