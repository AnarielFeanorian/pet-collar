module.exports = {
  server: {
    port: process.env.PORT || 3000,
    wsPort: process.env.WS_PORT || 8080
  },
  websocket: {
    maxConnections: 1000,
    heartbeatInterval: 30000
  },
  http: {
    enable: true,
    staticPath: './public'
  }
};
