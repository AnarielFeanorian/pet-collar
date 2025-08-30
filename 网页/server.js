const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// 设置静态文件目录
app.use(express.static(__dirname));

// 设置路由
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'pet-collar.html'));
});

app.get('/pet-collar.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'pet-collar.html'));
});

app.get('/pet-detail.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'pet-detail.html'));
});

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
    console.log('🚀 宠物智能项圈网站服务器已启动！');
    console.log(`📱 本地访问: http://localhost:${PORT}`);
    console.log(`🌐 网络访问: http://您的IP地址:${PORT}`);
    console.log(`📋 请将网络访问地址分享给其他人`);
    console.log('⏹️  按 Ctrl+C 停止服务器');
});

// 获取本机IP地址
const os = require('os');
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const interface of interfaces[name]) {
            const {address, family, internal} = interface;
            if (family === 'IPv4' && !internal) {
                return address;
            }
        }
    }
    return 'localhost';
}

const localIP = getLocalIP();
console.log(`💡 您的本机IP地址: ${localIP}`);
console.log(`🔗 其他人可以通过以下地址访问:`);
console.log(`   http://${localIP}:${PORT}`);

