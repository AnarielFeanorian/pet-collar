Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   宠物智能项圈网站服务器启动器" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 检查Node.js环境
Write-Host "正在检查Node.js环境..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js环境正常: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ 错误：未检测到Node.js，请先安装Node.js" -ForegroundColor Red
    Write-Host "📥 下载地址：https://nodejs.org/" -ForegroundColor Blue
    Read-Host "按回车键退出"
    exit 1
}

Write-Host ""

# 安装依赖
Write-Host "正在安装依赖包..." -ForegroundColor Yellow
try {
    npm install
    Write-Host "✅ 依赖安装完成" -ForegroundColor Green
} catch {
    Write-Host "❌ 依赖安装失败" -ForegroundColor Red
    Read-Host "按回车键退出"
    exit 1
}

Write-Host ""

# 启动服务器
Write-Host "🚀 正在启动服务器..." -ForegroundColor Green
Write-Host ""
node server.js

