/**
 * lib/oanda.js — OANDA API Client
 *
 * Supports:
 * - Practice (paper trading) — gratis, register di oanda.com
 * - Live account
 *
 * Endpoint base:
 *   Practice: https://api-fxtrade.oanda.com
 *   Live:     https://api-fxtrade.oanda.com  (sama, beda account type)
 *
 * Untuk mendapatkan API key:
 * 1. Daftar di https://www.oanda.com/register/
 * 2. Login ke My Account → Manage API Access → Generate Token
 */

const OANDA_API_KEY    = process.env.OANDA_API_KEY    || '';
const OANDA_ACCOUNT_ID = process.env.OANDA_ACCOUNT_ID || '';
const OANDA_ENV        = process.env.OANDA_ENV        || 'practice';

const BASE_URL = OANDA_ENV === 'live'
  ? 'https://api-fxtrade.oanda.com'
  : 'https://api-fxpractice.oanda.com';

// Pip value per pair (untuk konversi harga ke pips)
export const PIP_VALUES = {
  'EUR_USD': 0.0001, 'GBP_USD': 0.0001, 'AUD_USD': 0.0001, 'NZD_USD': 0.0001,
  'USD_CAD': 0.0001, 'USD_CHF': 0.0001, 'EUR_GBP': 0.0001, 'EUR_JPY': 0.01,
  'GBP_JPY': 0.01,  'USD_JPY': 0.01,   'AUD_JPY': 0.01,   'CHF_JPY': 0.01,
  'EUR_CHF': 0.0001,'EUR_AUD': 0.0001, 'GBP_AUD': 0.0001, 'GBP_NZD': 0.0001,
  'XAU_USD': 0.01,  'XAG_USD': 0.001,
};

// Format instrument: "EUR/USD" → "EUR_USD"
export function toInstrument(pair) {
  return pair.replace('/', '_').toUpperCase();
}

// Harga ke pips
export function priceToPips(price, instrument) {
  const pip = PIP_VALUES[instrument] || 0.0001;
  return Math.round(price / pip);
}

// Pips ke harga
export function pipsToPrice(pips, instrument) {
  const pip = PIP_VALUES[instrument] || 0.0001;
  return parseFloat((pips * pip).toFixed(5));
}

async function oandaFetch(path, options = {}) {
  if (!OANDA_API_KEY) throw new Error('OANDA_API_KEY not configured');
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Authorization': `Bearer ${OANDA_API_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OANDA API error ${res.status}: ${err}`);
  }
  return res.json();
}

/**
 * Ambil candlestick data (OHLCV)
 * @param {string} instrument - e.g. "EUR_USD"
 * @param {string} granularity - S5, S10, S30, M1, M5, M15, M30, H1, H4, D, W, M
 * @param {number} count - jumlah candle
 * @returns {Array} candles [{time, open, high, low, close, volume}]
 */
export async function getOHLCV(instrument, granularity = 'M5', count = 100) {
  try {
    const data = await oandaFetch(
      `/v3/instruments/${instrument}/candles?count=${count}&granularity=${granularity}&price=M`
    );
    return (data.candles || [])
      .filter(c => c.complete)
      .map(c => ({
        time:   new Date(c.time).getTime(),
        open:   parseFloat(c.mid.o),
        high:   parseFloat(c.mid.h),
        low:    parseFloat(c.mid.l),
        close:  parseFloat(c.mid.c),
        volume: c.volume || 0,
      }));
  } catch (err) {
    console.error('getOHLCV error:', err.message);
    return generateDemoCandles(instrument, count);
  }
}

/**
 * Ambil harga terkini (bid/ask)
 */
export async function getTicker(instrument) {
  try {
    const data = await oandaFetch(`/v3/accounts/${OANDA_ACCOUNT_ID}/pricing?instruments=${instrument}`);
    const price = data.prices?.[0];
    if (!price) return null;
    const bid = parseFloat(price.bids[0].price);
    const ask = parseFloat(price.asks[0].price);
    return { bid, ask, mid: (bid + ask) / 2, spread: ask - bid, instrument };
  } catch {
    return null;
  }
}

/**
 * Ambil saldo account OANDA
 */
export async function getAccountBalance() {
  try {
    const data = await oandaFetch(`/v3/accounts/${OANDA_ACCOUNT_ID}/summary`);
    const acc  = data.account;
    return {
      balance:    parseFloat(acc.balance),
      nav:        parseFloat(acc.NAV),
      unrealizedPL: parseFloat(acc.unrealizedPL),
      marginUsed: parseFloat(acc.marginUsed),
      currency:   acc.currency,
    };
  } catch (err) {
    return null;
  }
}

/**
 * Buka order (Market Order)
 */
export async function openTrade(instrument, units, stopLoss, takeProfit) {
  const body = {
    order: {
      type: 'MARKET',
      instrument,
      units: units.toString(), // positif = BUY, negatif = SELL
      timeInForce: 'FOK',
      positionFill: 'DEFAULT',
      stopLossOnFill:   { price: stopLoss.toFixed(5),   timeInForce: 'GTC' },
      takeProfitOnFill: { price: takeProfit.toFixed(5), timeInForce: 'GTC' },
    },
  };
  return oandaFetch(`/v3/accounts/${OANDA_ACCOUNT_ID}/orders`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

/**
 * Tutup posisi
 */
export async function closeTrade(tradeId) {
  return oandaFetch(`/v3/accounts/${OANDA_ACCOUNT_ID}/trades/${tradeId}/close`, {
    method: 'PUT',
    body: JSON.stringify({ units: 'ALL' }),
  });
}

/**
 * Ambil posisi terbuka
 */
export async function getOpenTrades() {
  try {
    const data = await oandaFetch(`/v3/accounts/${OANDA_ACCOUNT_ID}/openTrades`);
    return (data.trades || []).map(t => ({
      id:         t.id,
      instrument: t.instrument,
      units:      parseInt(t.currentUnits),
      entryPrice: parseFloat(t.price),
      openTime:   t.openTime,
      unrealizedPL: parseFloat(t.unrealizedPL),
    }));
  } catch {
    return [];
  }
}

// ─── Demo candle generator (fallback jika tidak ada API key) ──────────────────
function generateDemoCandles(instrument, count) {
  const pip    = PIP_VALUES[instrument] || 0.0001;
  const prices = { EUR_USD: 1.0850, GBP_USD: 1.2650, USD_JPY: 149.50, AUD_USD: 0.6550, XAU_USD: 2320.0 };
  let base     = prices[instrument] || 1.1000;
  const candles = [];
  const now     = Date.now();
  for (let i = count; i >= 0; i--) {
    const vol  = (Math.random() - 0.5) * pip * 30;
    const open = base;
    const close = open + vol;
    const high  = Math.max(open, close) + Math.random() * pip * 10;
    const low   = Math.min(open, close) - Math.random() * pip * 10;
    candles.push({ time: now - i * 5 * 60000, open, high, low, close: parseFloat(close.toFixed(5)), volume: Math.floor(Math.random() * 1000) + 100 });
    base = parseFloat(close.toFixed(5));
  }
  return candles;
}
