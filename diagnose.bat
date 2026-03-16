@echo off
echo ============================================
echo Node.js and npm Diagnostic Tool
echo ============================================
echo.

echo Checking Node.js installation...
where node >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Node.js found at: 
    where node
) else (
    echo ❌ Node.js NOT found
    echo.
)

echo.
echo Checking npm installation...
where npm >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ npm found at: 
    where npm
) else (
    echo ❌ npm NOT found
    echo.
)

echo.
echo Checking Node.js version...
node --version 2>nul
if %errorlevel% equ 0 (
    echo ✅ Node.js version output above
) else (
    echo ❌ Node.js version command failed
)

echo.
echo Checking npm version...
npm --version 2>nul
if %errorlevel% equ 0 (
    echo ✅ npm version output above
) else (
    echo ❌ npm version command failed
)

echo.
echo Checking if modules can be loaded...
node test-node.js
echo.
echo ============================================
pause
