import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [status, setStatus] = useState({
    isRunning: false,
    startTime: null,
    balance: { BNB: '0', token: '0' },
    stats: {
      totalTrades: 0,
      successfulTrades: 0,
      failedTrades: 0
    },
    trades: []
  });

  const [config, setConfig] = useState({
    rpcUrl: 'https://bsc-dataseed1.binance.org',
    tokenAddress: '',
    privateKey: '',
    tradeAmount: '0.01',
    interval: 60000,
    slippage: 5
  });

  const [showConfig, setShowConfig] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchStatus = async () => {
    try {
      const response = await axios.get(`${API_BASE}/status`);
      setStatus(response.data);
    } catch (error) {
      console.error('获取状态失败:', error);
    }
  };

  const handleStart = async () => {
    if (!config.tokenAddress || !config.privateKey) {
      alert('请先配置代币地址和私钥');
      setShowConfig(true);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/start`, config);
      alert(response.data.message);
      await fetchStatus();
    } catch (error) {
      alert('启动失败: ' + (error.response?.data?.error || error.message));
    }
    setLoading(false);
  };

  const handleStop = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/stop`);
      alert(response.data.message);
      await fetchStatus();
    } catch (error) {
      alert('停止失败: ' + (error.response?.data?.error || error.message));
    }
    setLoading(false);
  };

  const handleConfigChange = (field, value) => {
    setConfig({ ...config, [field]: value });
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>🤖 Four.meme 自动做市机器人</h1>
        <p className="subtitle">BSC链自动做市交易系统</p>
      </header>

      <div className="container">
        {/* Status Card */}
        <div className="card status-card">
          <h2>📊 运行状态</h2>
          <div className="status-grid">
            <div className="status-item">
              <span className="label">状态:</span>
              <span className={`status-badge ${status.isRunning ? 'running' : 'stopped'}`}>
                {status.isRunning ? '🟢 运行中' : '🔴 已停止'}
              </span>
            </div>
            {status.startTime && (
              <div className="status-item">
                <span className="label">启动时间:</span>
                <span>{new Date(status.startTime).toLocaleString('zh-CN')}</span>
              </div>
            )}
          </div>

          <div className="balance-grid">
            <div className="balance-item">
              <div className="balance-label">BNB 余额</div>
              <div className="balance-value">{parseFloat(status.balance.BNB).toFixed(4)}</div>
            </div>
            <div className="balance-item">
              <div className="balance-label">代币余额</div>
              <div className="balance-value">{parseFloat(status.balance.token).toFixed(4)}</div>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-value">{status.stats.totalTrades}</div>
              <div className="stat-label">总交易次数</div>
            </div>
            <div className="stat-item success">
              <div className="stat-value">{status.stats.successfulTrades}</div>
              <div className="stat-label">成功交易</div>
            </div>
            <div className="stat-item failed">
              <div className="stat-value">{status.stats.failedTrades}</div>
              <div className="stat-label">失败交易</div>
            </div>
          </div>

          <div className="control-buttons">
            <button 
              className="btn btn-primary"
              onClick={handleStart}
              disabled={status.isRunning || loading}
            >
              {loading ? '⏳ 启动中...' : '▶️ 启动机器人'}
            </button>
            <button 
              className="btn btn-danger"
              onClick={handleStop}
              disabled={!status.isRunning || loading}
            >
              {loading ? '⏳ 停止中...' : '⏹️ 停止机器人'}
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => setShowConfig(!showConfig)}
            >
              ⚙️ {showConfig ? '隐藏配置' : '显示配置'}
            </button>
          </div>
        </div>

        {/* Config Card */}
        {showConfig && (
          <div className="card config-card">
            <h2>⚙️ 机器人配置</h2>
            <div className="config-form">
              <div className="form-group">
                <label>RPC节点地址:</label>
                <input
                  type="text"
                  value={config.rpcUrl}
                  onChange={(e) => handleConfigChange('rpcUrl', e.target.value)}
                  placeholder="https://bsc-dataseed1.binance.org"
                />
              </div>
              <div className="form-group">
                <label>代币合约地址:</label>
                <input
                  type="text"
                  value={config.tokenAddress}
                  onChange={(e) => handleConfigChange('tokenAddress', e.target.value)}
                  placeholder="0x..."
                />
              </div>
              <div className="form-group">
                <label>钱包私钥:</label>
                <input
                  type="password"
                  value={config.privateKey}
                  onChange={(e) => handleConfigChange('privateKey', e.target.value)}
                  placeholder="私钥 (仅本地存储)"
                />
              </div>
              <div className="form-group">
                <label>每次交易金额 (BNB):</label>
                <input
                  type="number"
                  step="0.001"
                  value={config.tradeAmount}
                  onChange={(e) => handleConfigChange('tradeAmount', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>交易间隔 (毫秒):</label>
                <input
                  type="number"
                  value={config.interval}
                  onChange={(e) => handleConfigChange('interval', parseInt(e.target.value))}
                />
                <small>1000ms = 1秒, 建议60000ms (1分钟)</small>
              </div>
              <div className="form-group">
                <label>滑点容忍度 (%):</label>
                <input
                  type="number"
                  value={config.slippage}
                  onChange={(e) => handleConfigChange('slippage', parseInt(e.target.value))}
                />
              </div>
            </div>
          </div>
        )}

        {/* Trades Card */}
        <div className="card trades-card">
          <h2>📜 交易历史</h2>
          {status.trades.length === 0 ? (
            <p className="no-trades">暂无交易记录</p>
          ) : (
            <div className="trades-list">
              {status.trades.map((trade, index) => (
                <div key={index} className={`trade-item ${trade.type}`}>
                  <div className="trade-header">
                    <span className={`trade-type ${trade.type}`}>
                      {trade.type === 'buy' ? '📈 买入' : trade.type === 'sell' ? '📉 卖出' : '❌ 错误'}
                    </span>
                    <span className="trade-time">
                      {new Date(trade.timestamp).toLocaleTimeString('zh-CN')}
                    </span>
                  </div>
                  <div className="trade-details">
                    {trade.amount && <div>数量: {trade.amount}</div>}
                    {trade.txHash && (
                      <div className="trade-hash">
                        交易哈希: <code>{trade.txHash.substring(0, 16)}...</code>
                      </div>
                    )}
                    {trade.error && <div className="trade-error">错误: {trade.error}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info Card */}
        <div className="card info-card">
          <h2>ℹ️ 使用说明</h2>
          <div className="info-content">
            <ol>
              <li>点击 "显示配置" 按钮配置机器人参数</li>
              <li>输入您的钱包私钥和要做市的代币地址</li>
              <li>设置交易金额和间隔时间</li>
              <li>点击 "启动机器人" 开始自动做市</li>
              <li>机器人会自动执行买入和卖出操作，维持市场流动性</li>
              <li>随时可以点击 "停止机器人" 暂停交易</li>
            </ol>
            <div className="warning">
              <strong>⚠️ 风险提示:</strong>
              <ul>
                <li>请确保钱包有足够的BNB作为交易手续费</li>
                <li>私钥仅存储在本地，但请妥善保管</li>
                <li>做市交易有风险，请谨慎设置交易参数</li>
                <li>建议先用小金额测试</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <footer className="footer">
        <p>Four.meme 自动做市机器人 v1.0.0 | BSC链支持</p>
      </footer>
    </div>
  );
}

export default App;
