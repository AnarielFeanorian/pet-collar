const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const config = require('./config');

class SmartTerminalServer {
  constructor() {
    this.app = express();
    this.server = http.createServer(this.app);
    this.wss = new WebSocket.Server({ server: this.server });
    this.connections = new Map();
    this.init();
  }

  init() {
    this.setupExpress();
    this.setupWebSocket();
    this.startServer();
  }

  setupExpress() {
    // 静态文件服务
    this.app.use(express.static(config.http.staticPath));
    
    // 路由配置
    this.app.get('/', (req, res) => {
      res.sendFile(path.join(__dirname, 'public', 'index.html'));
    });

    // API路由
    this.app.get('/api/status', (req, res) => {
      res.json({
        status: 'running',
        connections: this.connections.size,
        uptime: process.uptime()
      });
    });

    console.log(`HTTP服务器配置完成，静态文件路径: ${config.http.staticPath}`);
  }

  setupWebSocket() {
    this.wss.on('connection', (ws, req) => {
      const clientId = this.generateClientId();
      this.connections.set(clientId, ws);
      
      console.log(`客户端连接: ${clientId}, 总连接数: ${this.connections.size}`);
      
      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data);
          this.broadcast(message, clientId);
        } catch (e) {
          this.broadcast({ type: 'raw', data: data.toString() }, clientId);
        }
      });
      
      ws.on('close', () => {
        this.connections.delete(clientId);
        console.log(`客户端断开: ${clientId}, 剩余连接数: ${this.connections.size}`);
      });
      
      ws.on('error', (error) => {
        console.error(`WebSocket错误: ${error.message}`);
        this.connections.delete(clientId);
      });
    });
    
    console.log('WebSocket服务器配置完成');
  }

  generateClientId() {
    return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  broadcast(message, excludeId = null) {
    this.connections.forEach((ws, clientId) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          ...message,
          timestamp: Date.now(),
          from: excludeId,
          to: clientId
        }));
      }
    });
  }

  startServer() {
    this.server.listen(config.server.port, () => {
      console.log(`智能终端管理系统启动成功！`);
      console.log(`HTTP服务器: http://127.0.0.1:${config.server.port}`);
      console.log(`WebSocket服务器: ws://127.0.0.1:${config.server.wsPort}`);
      console.log(`前端页面: http://127.0.0.1:${config.server.port}`);
    });
  }
}

new SmartTerminalServer();
