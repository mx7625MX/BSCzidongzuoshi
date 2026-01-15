#!/bin/bash

echo "======================================"
echo "  Four.meme 自动做市机器人启动器"
echo "======================================"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "🔧 首次运行，正在安装依赖..."
    npm install
    echo ""
fi

# Check if frontend is built
if [ ! -d "frontend/build" ]; then
    echo "🔨 正在构建前端..."
    cd frontend && npm run build && cd ..
    echo ""
fi

echo "🚀 启动 Four.meme 做市机器人..."
echo ""
echo "应用将在几秒钟内打开..."
echo "请勿关闭此窗口！"
echo ""

# Set environment variable for development
export ELECTRON_START_URL=http://localhost:3000

# Start the application
npm run dev
