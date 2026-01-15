@echo off
chcp 65001 >nul
cls

echo ======================================
echo   Four.meme 自动做市机器人启动器
echo ======================================
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo 🔧 首次运行，正在安装依赖...
    call npm install
    echo.
)

REM Check if frontend is built
if not exist "frontend\build" (
    echo 🔨 正在构建前端...
    cd frontend
    call npm run build
    cd ..
    echo.
)

echo 🚀 启动 Four.meme 做市机器人...
echo.
echo 应用将在几秒钟内打开...
echo 请勿关闭此窗口！
echo.

REM Set environment variable for development
set ELECTRON_START_URL=http://localhost:3000

REM Start the application
call npm run dev

pause
