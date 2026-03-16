@echo off
echo Testing Registration Endpoint...
echo.

curl -s http://localhost:3000/api/register >nul 2>&1
if %errorlevel% equ  0 (
    echo SUCCESS: Registration endpoint is available!
    echo.
    echo Try creating a student account now.
) else (
    echo FAILED: Registration endpoint not found
    echo.
    echo Server needs to be restarted to include new registration functionality.
    echo.
    echo Please:
    echo 1. Stop the server (Ctrl+C)
    echo 2. Restart with: npm start
    echo 3. Then try registration again
)
echo.
echo.
pause
