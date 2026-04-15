# 📊 ForexTrader — AI-Powered Forex Trading Bot

Diadaptasi dari **IndoTrader** (crypto Indodax) ke **Forex** dengan broker OANDA.

---

## 🔑 Fitur Utama

| Fitur | Detail |
|-------|--------|
| **19 Pair Forex** | EUR/USD, GBP/USD, USD/JPY, XAU/USD, dll |
| **BUY & SELL** | Bisa long dan short (forex support dua arah) |
| **5 Level Bot** | Scalper → Smart → AI Score → Adaptive → Full Context |
| **Demo Mode** | Paper trading $10.000 tanpa API key |
| **Practice Mode** | OANDA practice account (gratis, uang virtual) |
| **Live Mode** | OANDA live account (uang nyata) |
| **Indikator** | RSI, EMA, MACD, BB, S/R, Fibonacci, VWAP, ADX, Divergence |
| **Risk Manager** | Lot sizing otomatis, Trailing Stop, Partial TP, Breakeven |
| **Session Filter** | Tokyo, London, New York, Overlap detection |
| **Mobile PWA** | Bisa diinstall di HP seperti aplikasi |

---

## 🚀 Quick Start (Demo Mode — Tanpa API Key)

```bash
# 1. Clone / upload ke Termux atau PC
cd forextrader

# 2. Install dependencies
npm install

# 3. Copy .env
cp .env.example .env

# 4. Jalankan
npm run dev
```

Buka di browser: **http://localhost:3000**

Login default:
- Email: `admin@forextrader.app`
- Password: `forextrader123`

Bot langsung bisa digunakan dalam **Demo Mode** tanpa API key apapun.

---

## ⚙️ Setup OANDA (Practice / Live)

### Langkah 1: Daftar OANDA

1. Buka https://www.oanda.com/register/
2. Pilih **Practice Account** (gratis, uang virtual $100.000)
3. Verifikasi email
4. Login ke dashboard OANDA

### Langkah 2: Dapatkan API Key

1. Login ke https://www.oanda.com/account/tpa/personal_token
2. Klik **Generate** → Copy token
3. Catat juga **Account ID** dari dashboard (format: 123-456-7890123-001)

### Langkah 3: Update .env

```env
OANDA_API_KEY=your_token_disini
OANDA_ACCOUNT_ID=123-456-7890123-001
OANDA_ENV=practice        # ganti ke "live" untuk live trading

AUTH_EMAIL=admin@kamu.app
AUTH_PASSWORD=password_kamu_yang_kuat

DEMO_BALANCE=10000
```

### Langkah 4: Restart bot

```bash
npm run build && npm start
```

---

## 🚂 Deploy ke Railway

### Persiapan

```bash
# Di Termux atau PC, install Railway CLI
npm install -g @railway/cli

# Login ke Railway
railway login
```

### Deploy

```bash
cd forextrader

# Init project baru di Railway
railway init

# Set environment variables
railway variables set OANDA_API_KEY=your_token
railway variables set OANDA_ACCOUNT_ID=your_account_id
railway variables set OANDA_ENV=practice
railway variables set AUTH_EMAIL=admin@kamu.app
railway variables set AUTH_PASSWORD=password_kuat
railway variables set NODE_ENV=production

# Deploy
railway up
```

### Alternatif: Deploy via GitHub

1. Push ke GitHub:
```bash
git init
git add .
git commit -m "Initial ForexTrader"
git remote add origin https://github.com/username/forextrader.git
git push -u origin main
```

2. Di https://railway.app → New Project → Deploy from GitHub
3. Pilih repo → Set variables di Settings → Deploy

---

## 📱 Install sebagai PWA (Android)

1. Buka URL bot di Chrome Android
2. Tap ⋮ (titik tiga) → **Add to Home Screen**
3. Tap **Add** → App muncul di home screen
4. Buka dari home screen → tampil fullscreen seperti aplikasi native

---

## 🎮 Cara Pakai Bot

### Demo Mode (Mulai di sini)

1. Login dengan kredensial default
2. Di tab **Home** → pilih pair (misal EUR/USD)
3. Pilih timeframe (5m disarankan untuk mulai)
4. Pilih Level 1 (Scalper) untuk pemula
5. Direction: **both** (bot bisa BUY dan SELL)
6. Tap **Start** → bot mulai analisa setiap 5 detik

### Level Bot

| Level | Nama | Cocok Untuk |
|-------|------|-------------|
| ⚡ L1 | Scalper | Trading cepat, banyak sinyal |
| 🧠 L2 | Smart | Filter otomatis, lebih selektif |
| 📊 L3 | AI Score | Multi-indikator, akurasi lebih tinggi |
| 🤖 L4 | Adaptive | ATR + S/R filter, cocok volatilitas |
| 🔴 L5 | Full Context | Semua filter aktif, hanya sinyal terbaik |

**Rekomendasi:**
- Pemula: L1 atau L2
- Intermediate: L3
- Advanced: L4 atau L5

### Risk Management

- **Max Risk %**: Persentase balance per trade (standar forex: 1-2%)
- **Stop Loss**: Berapa pips SL dari entry
- **Take Profit**: Berapa pips TP dari entry (R:R otomatis dihitung)
- **Trailing Stop**: SL ikut naik saat profit
- **Partial TP**: Jual 50% posisi saat TP 50% tercapai
- **Breakeven**: SL otomatis digeser ke entry setelah profit 30%
- **Max Hold**: Paksa keluar setelah N jam jika posisi nyangkut

### Sesi Trading Forex

Bot otomatis skip saat sesi sepi:

| Sesi | Waktu UTC | Kualitas |
|------|-----------|----------|
| Tokyo | 00:00–09:00 | Bagus untuk JPY |
| London | 07:00–16:00 | 🔥 Terbaik |
| New York | 12:00–21:00 | Bagus |
| **London-NY Overlap** | **12:00–16:00** | **🔥🔥 Terbaik** |
| Sepi | 21:00–07:00 | Bot standby |

---

## 🔧 Konfigurasi Lanjutan

### .env Lengkap

```env
# OANDA API
OANDA_API_KEY=your_token
OANDA_ACCOUNT_ID=your_account_id
OANDA_ENV=practice          # practice | live

# Auth
AUTH_EMAIL=admin@forextrader.app
AUTH_PASSWORD=forextrader123

# Demo
DEMO_BALANCE=10000           # saldo demo dalam USD

# Risk defaults (bisa diubah di UI)
MAX_POSITIONS=1
MAX_RISK_PERCENT=2           # 2% per trade
STOP_LOSS_PIPS=30
TAKE_PROFIT_PIPS=60
TRAILING_STOP_PIPS=15
MAX_CONSECUTIVE_LOSSES=3
DEFAULT_LOT_SIZE=0.01        # micro lot

# App
NEXT_PUBLIC_APP_URL=https://your-app.railway.app
NODE_ENV=production
```

### Lot Size Reference

| Nama | Ukuran | Pip Value (EUR/USD) |
|------|--------|---------------------|
| Micro Lot | 0.01 | $0.10/pip |
| Mini Lot | 0.10 | $1.00/pip |
| Standard Lot | 1.00 | $10.00/pip |

*Rekomendasi mulai: 0.01 lot (micro) untuk akun < $1000*

---

## ❓ Troubleshooting

### Bot tidak mau start
- Cek apakah OANDA_API_KEY sudah benar di .env
- Untuk Demo Mode, tidak perlu API key — langsung bisa start

### Sinyal selalu HOLD
- Normal terjadi di luar sesi trading (21:00–07:00 UTC)
- Coba timeframe lebih besar (1h atau 4h)
- Coba Level 1 atau 2 yang lebih longgar

### Error "Insufficient candle data"
- Bot butuh minimal 30 candle
- Tunggu sebentar atau coba timeframe yang berbeda

### OANDA API Error 401
- API token expired atau salah — generate ulang di OANDA dashboard

### Build error di Railway
- Pastikan Node.js versi 18+ (Railway sudah default Node 18)
- Cek `railway logs` untuk detail error

---

## 📂 Struktur Projek

```
forextrader/
├── app/
│   ├── api/
│   │   ├── auth/route.js       ← Login
│   │   ├── balance/route.js    ← Saldo OANDA
│   │   ├── bot/route.js        ← Bot controller utama
│   │   ├── market/route.js     ← Data market + indikator
│   │   └── settings/route.js  ← Risk settings
│   ├── globals.css
│   ├── layout.jsx
│   └── page.jsx
├── components/
│   ├── Dashboard.jsx           ← UI utama
│   ├── LoginScreen.jsx
│   ├── CandleChart.jsx
│   ├── PositionCard.jsx
│   └── TradeLog.jsx
├── lib/
│   ├── oanda.js                ← OANDA API client
│   ├── indicators.js           ← Semua indikator teknikal
│   ├── riskManager.js          ← Risk & lot sizing
│   ├── tradingEngine.js        ← Signal L1-L5 + main cycle
│   └── demoStore.js            ← State demo mode
├── public/
│   └── manifest.json
├── .env.example
├── .gitignore
├── next.config.js
├── package.json
├── railway.json
└── tailwind.config.js
```

---

## ⚠️ Disclaimer

Bot ini adalah alat bantu analisa teknikal. Trading forex mengandung risiko tinggi termasuk kehilangan seluruh modal. Gunakan demo/practice account terlebih dahulu sebelum trading dengan uang nyata. Pembuat tidak bertanggung jawab atas kerugian trading.

---

*ForexTrader v1.0 — Diadaptasi dari IndoTrader*
