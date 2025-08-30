#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
宠物智能项圈网站服务器
让其他人可以通过网络访问您的网站
"""

import http.server
import socketserver
import socket
import os
import sys
from urllib.parse import urlparse

def get_local_ip():
    """获取本机IP地址"""
    try:
        # 创建一个UDP套接字
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        # 连接一个外部地址（不需要真实连接）
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "localhost"

def main():
    PORT = 8000
    
    # 获取本机IP
    local_ip = get_local_ip()
    
    # 切换到脚本所在目录
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(script_dir)
    
    # 创建服务器
    Handler = http.server.SimpleHTTPRequestHandler
    
    try:
        with socketserver.TCPServer(("", PORT), Handler) as httpd:
            print("=" * 50)
            print("🚀 宠物智能项圈网站服务器已启动！")
            print("=" * 50)
            print(f"📱 本地访问: http://localhost:{PORT}")
            print(f"🌐 网络访问: http://{local_ip}:{PORT}")
            print(f"💡 您的本机IP地址: {local_ip}")
            print(f"🔗 其他人可以通过以下地址访问:")
            print(f"   http://{local_ip}:{PORT}")
            print("=" * 50)
            print("📋 请将网络访问地址分享给其他人")
            print("⏹️  按 Ctrl+C 停止服务器")
            print("=" * 50)
            
            # 启动服务器
            httpd.serve_forever()
            
    except KeyboardInterrupt:
        print("\n🛑 服务器已停止")
    except OSError as e:
        if e.errno == 48:  # Address already in use
            print(f"❌ 错误：端口 {PORT} 已被占用")
            print("💡 请尝试关闭其他程序或使用其他端口")
        else:
            print(f"❌ 错误：{e}")
    except Exception as e:
        print(f"❌ 未知错误：{e}")

if __name__ == "__main__":
    main()

