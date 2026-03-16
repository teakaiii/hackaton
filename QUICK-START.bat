@echo off
echo ConcernTrack - Quick Start
echo ========================
echo.

REM Quick check and start
echo Starting server...
echo If this works, Node.js and npm are properly installed.
echo.

REM Try to start server directly
npm start

if %errorlevel% neq 0 (
    echo.
    echo Server failed to start. Check the error above.
    pause
)
