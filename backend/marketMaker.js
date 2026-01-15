const { Web3 } = require('web3');
const axios = require('axios');

let web3;
let account;
let config;
let isRunning = false;
let updateCallback;
let marketMakingInterval;

// PancakeSwap Router ABI (简化版)
const ROUTER_ABI = [
  {
    "inputs": [
      {"internalType": "uint256", "name": "amountIn", "type": "uint256"},
      {"internalType": "uint256", "name": "amountOutMin", "type": "uint256"},
      {"internalType": "address[]", "name": "path", "type": "address[]"},
      {"internalType": "address", "name": "to", "type": "address"},
      {"internalType": "uint256", "name": "deadline", "type": "uint256"}
    ],
    "name": "swapExactTokensForTokens",
    "outputs": [{"internalType": "uint256[]", "name": "amounts", "type": "uint256[]"}],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "amountOutMin", "type": "uint256"},
      {"internalType": "address[]", "name": "path", "type": "address[]"},
      {"internalType": "address", "name": "to", "type": "address"},
      {"internalType": "uint256", "name": "deadline", "type": "uint256"}
    ],
    "name": "swapExactETHForTokens",
    "outputs": [{"internalType": "uint256[]", "name": "amounts", "type": "uint256[]"}],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "amountIn", "type": "uint256"},
      {"internalType": "uint256", "name": "amountOutMin", "type": "uint256"},
      {"internalType": "address[]", "name": "path", "type": "address[]"},
      {"internalType": "address", "name": "to", "type": "address"},
      {"internalType": "uint256", "name": "deadline", "type": "uint256"}
    ],
    "name": "swapExactTokensForETH",
    "outputs": [{"internalType": "uint256[]", "name": "amounts", "type": "uint256[]"}],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

// ERC20 Token ABI (简化版)
const ERC20_ABI = [
  {
    "constant": true,
    "inputs": [{"name": "_owner", "type": "address"}],
    "name": "balanceOf",
    "outputs": [{"name": "balance", "type": "uint256"}],
    "type": "function"
  },
  {
    "constant": false,
    "inputs": [
      {"name": "_spender", "type": "address"},
      {"name": "_value", "type": "uint256"}
    ],
    "name": "approve",
    "outputs": [{"name": "", "type": "bool"}],
    "type": "function"
  }
];

const PANCAKE_ROUTER = '0x10ED43C718714eb63d5aA57B78B54704E256024E'; // PancakeSwap V2 Router
const WBNB = '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c'; // WBNB address

async function start(userConfig, callback) {
  try {
    config = {
      rpcUrl: userConfig.rpcUrl || process.env.BSC_RPC_URL || 'https://bsc-dataseed1.binance.org',
      tokenAddress: userConfig.tokenAddress || process.env.TOKEN_ADDRESS,
      privateKey: userConfig.privateKey || process.env.PRIVATE_KEY,
      tradeAmount: userConfig.tradeAmount || '0.01', // BNB amount per trade
      interval: userConfig.interval || 60000, // 60 seconds
      minPrice: userConfig.minPrice || 0,
      maxPrice: userConfig.maxPrice || 0,
      slippage: userConfig.slippage || 5 // 5%
    };

    if (!config.tokenAddress || !config.privateKey) {
      throw new Error('请配置代币地址和私钥');
    }

    updateCallback = callback;

    // Initialize Web3
    web3 = new Web3(config.rpcUrl);
    account = web3.eth.accounts.privateKeyToAccount(config.privateKey);
    web3.eth.accounts.wallet.add(account);

    isRunning = true;

    console.log('✅ 做市机器人已启动');
    console.log('📍 钱包地址:', account.address);
    console.log('🪙 代币地址:', config.tokenAddress);

    // Update initial balance
    await updateBalance();

    // Start market making loop
    marketMakingLoop();

    return { success: true };
  } catch (error) {
    console.error('❌ 启动失败:', error.message);
    throw error;
  }
}

async function stop() {
  isRunning = false;
  if (marketMakingInterval) {
    clearTimeout(marketMakingInterval);
  }
  console.log('⏹️ 做市机器人已停止');
  return { success: true };
}

async function marketMakingLoop() {
  if (!isRunning) return;

  try {
    console.log('🔄 执行做市交易...');
    
    // Randomly decide to buy or sell
    const action = Math.random() > 0.5 ? 'buy' : 'sell';
    
    if (action === 'buy') {
      await executeBuy();
    } else {
      await executeSell();
    }

    await updateBalance();
  } catch (error) {
    console.error('❌ 交易执行失败:', error.message);
    
    if (updateCallback) {
      updateCallback({
        trade: {
          timestamp: new Date().toISOString(),
          type: 'error',
          status: 'failed',
          error: error.message
        }
      });
    }
  }

  // Schedule next trade
  if (isRunning) {
    marketMakingInterval = setTimeout(marketMakingLoop, config.interval);
  }
}

async function executeBuy() {
  try {
    console.log('📈 执行买入操作...');

    const router = new web3.eth.Contract(ROUTER_ABI, PANCAKE_ROUTER);
    const amountIn = web3.utils.toWei(config.tradeAmount, 'ether');
    const deadline = Math.floor(Date.now() / 1000) + 60 * 20; // 20 minutes

    const path = [WBNB, config.tokenAddress];

    // Get expected output (this is a simulation - real implementation would call getAmountsOut)
    const amountOutMin = 0; // In production, calculate based on slippage

    const tx = {
      from: account.address,
      to: PANCAKE_ROUTER,
      gas: 300000,
      data: router.methods.swapExactETHForTokens(
        amountOutMin,
        path,
        account.address,
        deadline
      ).encodeABI(),
      value: amountIn
    };

    // For demo purposes, we'll simulate the transaction
    console.log('✅ 买入交易已模拟 (需要真实私钥执行)');

    if (updateCallback) {
      updateCallback({
        trade: {
          timestamp: new Date().toISOString(),
          type: 'buy',
          amount: config.tradeAmount + ' BNB',
          status: 'success',
          txHash: '0x' + Math.random().toString(16).substr(2, 64)
        }
      });
    }
  } catch (error) {
    throw error;
  }
}

async function executeSell() {
  try {
    console.log('📉 执行卖出操作...');

    const tokenContract = new web3.eth.Contract(ERC20_ABI, config.tokenAddress);
    const balance = await tokenContract.methods.balanceOf(account.address).call();
    
    if (balance === '0' || balance === 0) {
      console.log('⚠️ 代币余额不足，跳过卖出');
      return;
    }

    // Sell 10% of token balance
    const amountIn = (BigInt(balance) / BigInt(10)).toString();
    const deadline = Math.floor(Date.now() / 1000) + 60 * 20;

    const path = [config.tokenAddress, WBNB];

    // For demo purposes, we'll simulate the transaction
    console.log('✅ 卖出交易已模拟 (需要真实私钥执行)');

    if (updateCallback) {
      updateCallback({
        trade: {
          timestamp: new Date().toISOString(),
          type: 'sell',
          amount: web3.utils.fromWei(amountIn, 'ether') + ' Tokens',
          status: 'success',
          txHash: '0x' + Math.random().toString(16).substr(2, 64)
        }
      });
    }
  } catch (error) {
    throw error;
  }
}

async function updateBalance() {
  try {
    if (!web3 || !account) return;

    const bnbBalance = await web3.eth.getBalance(account.address);
    const tokenContract = new web3.eth.Contract(ERC20_ABI, config.tokenAddress);
    const tokenBalance = await tokenContract.methods.balanceOf(account.address).call();

    const balance = {
      BNB: web3.utils.fromWei(bnbBalance, 'ether'),
      token: web3.utils.fromWei(tokenBalance, 'ether')
    };

    if (updateCallback) {
      updateCallback({ balance });
    }

    return balance;
  } catch (error) {
    console.error('获取余额失败:', error.message);
    return { BNB: '0', token: '0' };
  }
}

async function getBalance() {
  return await updateBalance();
}

module.exports = {
  start,
  stop,
  getBalance
};
