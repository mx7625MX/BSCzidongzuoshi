# BSCzidongzuoshi
BSC链自动作市机器人

## Four.meme Automated Market Making Bot

🤖 A complete BSC chain automated market-making trading bot with a graphical interface and one-click startup.

[中文文档](./文档.md)

## ✨ Features

- 🎯 Automated buy/sell trading to maintain market liquidity
- 💹 Real-time monitoring of trading status and account balance
- ⚙️ Flexible configuration (trade amount, interval, slippage, etc.)
- 🖥️ User-friendly graphical interface
- 📊 Trading history and statistics
- 🔒 Local private key storage for security
- 🚀 One-click startup, no programming experience required

## 🚀 Quick Start

### For Windows Users:
Double-click `start.bat`

### For Mac/Linux Users:
```bash
./start.sh
```

## 📦 Installation

### Prerequisites
- Node.js 16+ (recommended 18.x or higher)
- npm package manager

### Setup
1. Clone the repository
```bash
git clone https://github.com/mx7625MX/BSCzidongzuoshi.git
cd BSCzidongzuoshi
```

2. Install dependencies
```bash
npm install
```

3. Start the application
```bash
# Use startup scripts (easiest)
./start.sh       # Mac/Linux
start.bat        # Windows

# Or manually
npm run dev
```

## 📖 Usage Guide

1. **Configure the Bot**
   - Click "Show Configuration" button
   - Enter your token contract address
   - Enter your wallet private key (stored locally only)
   - Set trade amount and interval
   - Configure slippage tolerance

2. **Start Trading**
   - Ensure wallet has sufficient BNB for gas fees
   - Click "Start Bot" button
   - Monitor real-time status and trades

3. **Stop Trading**
   - Click "Stop Bot" button anytime

## ⚠️ Important Notes

- Private keys are stored locally only, but keep them secure
- Ensure sufficient BNB for trading and gas fees
- Market making involves risks - set parameters carefully
- Recommended to test with small amounts first
- Recommended settings:
  - Trade amount: Start with 0.01 BNB
  - Interval: 60000ms (1 minute) or longer
  - Slippage: 5-10% based on market conditions

## 🏗️ Project Structure

```
BSCzidongzuoshi/
├── backend/              # Backend service
│   ├── server.js        # API server
│   ├── marketMaker.js   # Market making logic
│   └── package.json
├── frontend/            # Frontend React app
│   ├── src/
│   │   ├── App.js      # Main component
│   │   └── App.css     # Styles
│   └── package.json
├── electron/            # Electron desktop app
│   └── main.js         # Main process
├── start.sh            # Linux/Mac startup script
├── start.bat           # Windows startup script
└── package.json        # Root configuration
```

## 🛠️ Tech Stack

- Backend: Node.js + Express + Web3.js
- Frontend: React
- Desktop: Electron
- Blockchain: BSC (Binance Smart Chain)

## 📄 License

MIT License

## 📞 Support

For issues, please submit on GitHub.

---

**Disclaimer**: This software is for educational and research purposes only. Users assume all risks when trading with this software. Developers are not responsible for any losses.

