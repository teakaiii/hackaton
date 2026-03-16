@echo off
echo Testing ConcernTrack Server...
echo.

REM Quick test to see if server starts
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% equ  0 (
    echo SUCCESS: Server is running on port 3000!
    echo.
    echo Open your browser and navigate to: http://localhost:3000
) else (
    echo FAILED: Server is not responding on port 3000
    echo.
    echo Please check if the server started properly.
)
echo.
echo.
pause
