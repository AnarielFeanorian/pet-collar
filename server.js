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
          
          // 处理传感器请求
          if (message.type === 'sensor_request') {
            this.handleSensorRequest(message, clientId);
          } else {
            this.broadcast(message, clientId);
          }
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

  handleSensorRequest(message, clientId) {
    const { sensorType, requestId } = message;
    
    console.log(`收到传感器请求: ${sensorType}, 请求ID: ${requestId}, 客户端: ${clientId}`);
    
    // 模拟传感器数据生成
    setTimeout(() => {
      this.sendSensorResponse(sensorType, requestId, clientId);
    }, Math.random() * 3000 + 1000); // 1-4秒随机延迟
  }

  sendSensorResponse(sensorType, requestId, clientId) {
    const ws = this.connections.get(clientId);
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.log(`客户端 ${clientId} 已断开，无法发送传感器响应`);
      return;
    }

    // 生成模拟数据
    const sensorData = this.generateMockSensorData(sensorType);
    
    const response = {
      type: 'sensor_response',
      requestId: requestId,
      data: sensorData,
      timestamp: Date.now()
    };

    ws.send(JSON.stringify(response));
    console.log(`发送传感器响应: ${sensorType}, 数据: ${sensorData}`);
  }

  generateMockSensorData(sensorType) {
    switch (sensorType) {
      case 'temp':
        return `bodytemp:${(36.0 + Math.random() * 2).toFixed(1)}`;
      
      case 'hr':
        const hr = Math.floor(60 + Math.random() * 60);
        const spo2 = Math.floor(95 + Math.random() * 5);
        const sys = Math.floor(100 + Math.random() * 40);
        const dia = Math.floor(60 + Math.random() * 20);
        const resp = (12 + Math.random() * 8).toFixed(1);
        
        // 生成64个心电图数据点
        const waveData = [];
        for (let i = 0; i < 64; i++) {
          const base = Math.sin(i * 0.3) * 30;
          const noise = (Math.random() - 0.5) * 10;
          waveData.push(Math.floor(base + noise));
        }
        
        return `HRWAVE:${waveData.join(',')} HR:${hr} SPO2:${spo2} SYS:${sys} DIA:${dia} RESP:${resp}`;
      
      case 'mpu':
        return `Steps:${Math.floor(Math.random() * 10000)}`;
      
      case 'hum':
        const temp = (20 + Math.random() * 15).toFixed(1);
        const humidity = (30 + Math.random() * 50).toFixed(1);
        return `temperature:${temp} humidity:${humidity}`;
      
      default:
        return 'unknown sensor type';
    }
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
