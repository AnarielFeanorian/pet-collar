@echo off
echo 正在启动智能终端管理系统...
echo.
echo HTTP服务器: http://127.0.0.1:3000
echo WebSocket服务器: ws://127.0.0.1:3000
echo.
echo 按任意键启动服务器...
pause >nul
E:\nodejs\node.exe server.js
pause
