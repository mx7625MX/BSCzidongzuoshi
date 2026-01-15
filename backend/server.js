const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const marketMaker = require('./marketMaker');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Bot status
let botStatus = {
  isRunning: false,
  startTime: null,
  trades: [],
  balance: {
    BNB: '0',
    token: '0'
  },
  stats: {
    totalTrades: 0,
    successfulTrades: 0,
    failedTrades: 0,
    totalVolume: '0',
    profit: '0'
  }
};

// API Routes
app.get('/api/status', (req, res) => {
  res.json(botStatus);
});

app.post('/api/start', async (req, res) => {
  try {
    if (botStatus.isRunning) {
      return res.status(400).json({ error: '机器人已在运行中' });
    }

    const config = req.body;
    await marketMaker.start(config, updateBotStatus);
    
    botStatus.isRunning = true;
    botStatus.startTime = new Date().toISOString();
    
    res.json({ message: '机器人启动成功', status: botStatus });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/stop', async (req, res) => {
  try {
    if (!botStatus.isRunning) {
      return res.status(400).json({ error: '机器人未在运行' });
    }

    await marketMaker.stop();
    botStatus.isRunning = false;
    
    res.json({ message: '机器人已停止', status: botStatus });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/config', (req, res) => {
  res.json({
    rpcUrl: process.env.BSC_RPC_URL || 'https://bsc-dataseed1.binance.org',
    tokenAddress: process.env.TOKEN_ADDRESS || '',
    privateKey: process.env.PRIVATE_KEY ? '已配置' : '未配置'
  });
});

app.post('/api/config', (req, res) => {
  const { rpcUrl, tokenAddress, privateKey } = req.body;
  
  // Save to environment (in production, save to .env file)
  process.env.BSC_RPC_URL = rpcUrl;
  process.env.TOKEN_ADDRESS = tokenAddress;
  process.env.PRIVATE_KEY = privateKey;
  
  res.json({ message: '配置已更新' });
});

app.get('/api/trades', (req, res) => {
  res.json(botStatus.trades);
});

app.get('/api/balance', async (req, res) => {
  try {
    const balance = await marketMaker.getBalance();
    botStatus.balance = balance;
    res.json(balance);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

function updateBotStatus(update) {
  if (update.trade) {
    botStatus.trades.unshift(update.trade);
    if (botStatus.trades.length > 100) {
      botStatus.trades.pop();
    }
    botStatus.stats.totalTrades++;
    if (update.trade.status === 'success') {
      botStatus.stats.successfulTrades++;
    } else {
      botStatus.stats.failedTrades++;
    }
  }
  
  if (update.balance) {
    botStatus.balance = update.balance;
  }
  
  if (update.stats) {
    Object.assign(botStatus.stats, update.stats);
  }
}

app.listen(PORT, () => {
  console.log(`🚀 Four.meme做市机器人后端服务运行在端口 ${PORT}`);
});
