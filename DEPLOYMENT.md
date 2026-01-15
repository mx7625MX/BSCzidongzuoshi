# 部署指南 (Deployment Guide)

## 桌面应用打包

### 构建步骤

1. **安装所有依赖**
```bash
npm install
```

2. **构建前端**
```bash
npm run build:frontend
```

3. **打包桌面应用**
```bash
npm run build
```

### 打包结果

打包完成后，在 `dist/` 目录下会生成对应平台的安装包：

- **Windows**: `dist/Four.meme做市机器人 Setup 1.0.0.exe`
- **macOS**: `dist/Four.meme做市机器人-1.0.0.dmg`
- **Linux**: `dist/Four.meme做市机器人-1.0.0.AppImage`

### 分发

将生成的安装包分发给用户：

1. 用户下载对应平台的安装包
2. 双击安装包进行安装
3. 安装完成后，从桌面或应用菜单启动

## 服务器部署（可选）

如果需要将后端部署到服务器：

### 1. 准备服务器

- Ubuntu 20.04+ / CentOS 7+
- Node.js 16+
- PM2 进程管理器

### 2. 安装 PM2

```bash
npm install -g pm2
```

### 3. 启动后端服务

```bash
cd backend
pm2 start server.js --name "fourmeme-bot"
```

### 4. 配置开机自启

```bash
pm2 startup
pm2 save
```

### 5. 配置反向代理（Nginx）

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Docker 部署（推荐用于生产环境）

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

RUN npm install
RUN cd backend && npm install
RUN cd frontend && npm install && npm run build

COPY . .

EXPOSE 3001

CMD ["node", "backend/server.js"]
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  fourmeme-bot:
    build: .
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - BSC_RPC_URL=https://bsc-dataseed1.binance.org
    volumes:
      - ./data:/app/data
    restart: unless-stopped
```

### 启动

```bash
docker-compose up -d
```

## 环境变量配置

创建 `.env` 文件（基于 `.env.example`）：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入您的配置：

```env
BSC_RPC_URL=https://bsc-dataseed1.binance.org
TOKEN_ADDRESS=0x...
PRIVATE_KEY=your_private_key
PORT=3001
TRADE_AMOUNT=0.01
TRADE_INTERVAL=60000
SLIPPAGE=5
```

⚠️ **安全提示**: 
- 不要将 `.env` 文件提交到版本控制
- 使用环境变量或密钥管理服务存储敏感信息
- 定期更换私钥

## 更新和维护

### 更新应用

```bash
git pull origin main
npm install
npm run build:frontend
npm run build
```

### 查看日志

使用 PM2:
```bash
pm2 logs fourmeme-bot
```

使用 Docker:
```bash
docker-compose logs -f
```

### 监控

建议使用以下工具监控应用运行：

- PM2 监控: `pm2 monit`
- 日志分析: ELK Stack
- 性能监控: New Relic / DataDog
- 报警系统: PagerDuty / Slack

## 备份

定期备份以下内容：

1. **配置文件**: `.env`, `config.json`
2. **交易记录**: 数据库或日志文件
3. **钱包信息**: 安全地备份私钥

## 安全建议

1. **使用 HTTPS**: 配置 SSL 证书
2. **防火墙**: 限制不必要的端口访问
3. **定期更新**: 保持依赖包最新
4. **监控异常**: 设置异常报警
5. **访问控制**: 使用身份验证和授权

---

有任何问题，请查看文档或提交 Issue。
