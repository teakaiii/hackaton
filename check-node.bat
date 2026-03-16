@echo off
echo Checking Node.js...
node --version >nul 2>&1
if %errorlevel% equ  0 (
    echo SUCCESS: Node.js is working
) else (
    echo ERROR: Node.js is not working
)
echo.
echo Checking server.js syntax...
node -c server.js >nul 2>&1
if %errorlevel% equ  0 (
    echo SUCCESS: server.js syntax is correct
) else (
    echo ERROR: server.js has syntax errors
)
echo.
pause
