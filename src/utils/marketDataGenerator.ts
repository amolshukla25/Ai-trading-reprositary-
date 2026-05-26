/**
 * SPDX-License-Identifier: Apache-2.0
 */

import { MarketCandle, AssetClass } from "../types";

export interface AssetInfo {
  ticker: string;
  name: string;
  assetClass: AssetClass;
  basePrice: number;
}

export const SUPPORTED_ASSETS: AssetInfo[] = [
  // NIFTY 50 Constituents (ALL 50 STOCKS)
  { ticker: "RELIANCE", name: "Reliance Industries Ltd", assetClass: "EQUITY", basePrice: 2850 },
  { ticker: "TCS", name: "Tata Consultancy Services Ltd", assetClass: "EQUITY", basePrice: 3820 },
  { ticker: "HDFCBANK", name: "HDFC Bank Ltd", assetClass: "EQUITY", basePrice: 1610 },
  { ticker: "ICICIBANK", name: "ICICI Bank Ltd", assetClass: "EQUITY", basePrice: 1120 },
  { ticker: "INFYS", name: "Infosys Ltd", assetClass: "EQUITY", basePrice: 1420 },
  { ticker: "BHARTIARTL", name: "Bharti Airtel Ltd", assetClass: "EQUITY", basePrice: 1390 },
  { ticker: "SBIN", name: "State Bank of India", assetClass: "EQUITY", basePrice: 810 },
  { ticker: "ITC", name: "ITC Ltd", assetClass: "EQUITY", basePrice: 430 },
  { ticker: "HINDUNILVR", name: "Hindustan Unilever Ltd", assetClass: "EQUITY", basePrice: 2340 },
  { ticker: "LT", name: "Larsen & Toubro Ltd", assetClass: "EQUITY", basePrice: 3450 },
  { ticker: "AXISBANK", name: "Axis Bank Ltd", assetClass: "EQUITY", basePrice: 1140 },
  { ticker: "ADANIENT", name: "Adani Enterprises Ltd", assetClass: "EQUITY", basePrice: 3120 },
  { ticker: "BAJFINANCE", name: "Bajaj Finance Ltd", assetClass: "EQUITY", basePrice: 6850 },
  { ticker: "MARUTI", name: "Maruti Suzuki India Ltd", assetClass: "EQUITY", basePrice: 12450 },
  { ticker: "SUNPHARMA", name: "Sun Pharmaceutical Industries Ltd", assetClass: "EQUITY", basePrice: 1530 },
  { ticker: "HCLTECH", name: "HCL Technologies Ltd", assetClass: "EQUITY", basePrice: 1315 },
  { ticker: "TATAMOTORS", name: "Tata Motors Ltd", assetClass: "EQUITY", basePrice: 960 },
  { ticker: "NTPC", name: "NTPC Ltd", assetClass: "EQUITY", basePrice: 360 },
  { ticker: "TITAN", name: "Titan Company Ltd", assetClass: "EQUITY", basePrice: 3250 },
  { ticker: "COALINDIA", name: "Coal India Ltd", assetClass: "EQUITY", basePrice: 460 },
  { ticker: "KOTAKBANK", name: "Kotak Mahindra Bank Ltd", assetClass: "EQUITY", basePrice: 1670 },
  { ticker: "POWERGRID", name: "Power Grid Corp of India Ltd", assetClass: "EQUITY", basePrice: 310 },
  { ticker: "ULTRACEMCO", name: "UltraTech Cement Ltd", assetClass: "EQUITY", basePrice: 9800 },
  { ticker: "ONGC", name: "Oil & Natural Gas Corp Ltd", assetClass: "EQUITY", basePrice: 275 },
  { ticker: "M&M", name: "Mahindra & Mahindra Ltd", assetClass: "EQUITY", basePrice: 2600 },
  { ticker: "JSWSTEEL", name: "JSW Steel Ltd", assetClass: "EQUITY", basePrice: 890 },
  { ticker: "ADANIPORTS", name: "Adani Ports & SEZ Ltd", assetClass: "EQUITY", basePrice: 1310 },
  { ticker: "TATASTEEL", name: "Tata Steel Ltd", assetClass: "EQUITY", basePrice: 165 },
  { ticker: "WIPRO", name: "Wipro Ltd", assetClass: "EQUITY", basePrice: 440 },
  { ticker: "ASIANPAINT", name: "Asian Paints Ltd", assetClass: "EQUITY", basePrice: 2880 },
  { ticker: "HINDALCO", name: "Hindalco Industries Ltd", assetClass: "EQUITY", basePrice: 630 },
  { ticker: "GRASIM", name: "Grasim Industries Ltd", assetClass: "EQUITY", basePrice: 2360 },
  { ticker: "LTIM", name: "LTIMindtree Ltd", assetClass: "EQUITY", basePrice: 4750 },
  { ticker: "TECHM", name: "Tech Mahindra Ltd", assetClass: "EQUITY", basePrice: 1310 },
  { ticker: "TATACONSUM", name: "Tata Consumer Products Ltd", assetClass: "EQUITY", basePrice: 1080 },
  { ticker: "CIPLA", name: "Cipla Ltd", assetClass: "EQUITY", basePrice: 1470 },
  { ticker: "NESTLEIND", name: "Nestle India Ltd", assetClass: "EQUITY", basePrice: 2530 },
  { ticker: "APOLLOHOSP", name: "Apollo Hospitals Enterprise Ltd", assetClass: "EQUITY", basePrice: 5950 },
  { ticker: "EICHERMOT", name: "Eicher Motors Ltd", assetClass: "EQUITY", basePrice: 4550 },
  { ticker: "DIVISLAB", name: "Divi's Laboratories Ltd", assetClass: "EQUITY", basePrice: 3810 },
  { ticker: "BAJAJFINSV", name: "Bajaj Finserv Ltd", assetClass: "EQUITY", basePrice: 1580 },
  { ticker: "SBILIFE", name: "SBI Life Insurance Co Ltd", assetClass: "EQUITY", basePrice: 1450 },
  { ticker: "BPCL", name: "Bharat Petroleum Corp Ltd", assetClass: "EQUITY", basePrice: 590 },
  { ticker: "BRITANNIA", name: "Britannia Industries Ltd", assetClass: "EQUITY", basePrice: 5410 },
  { ticker: "HEROCOTO", name: "Hero MotoCorp Ltd", assetClass: "EQUITY", basePrice: 5040 },
  { ticker: "DRREDDY", name: "Dr. Reddy's Laboratories Ltd", assetClass: "EQUITY", basePrice: 5980 },
  { ticker: "INDUSINDBK", name: "IndusInd Bank Ltd", assetClass: "EQUITY", basePrice: 1360 },
  { ticker: "BAJAJ-AUTO", name: "Bajaj Auto Ltd", assetClass: "EQUITY", basePrice: 8950 },
  { ticker: "SHRIRAMFIN", name: "Shriram Finance Ltd", assetClass: "EQUITY", basePrice: 2350 },
  { ticker: "HDFCLIFE", name: "HDFC Life Insurance Co Ltd", assetClass: "EQUITY", basePrice: 580 },
  // Major Indices, Crypto, Commodities & Forex for extended coverage
  { ticker: "NIFTY-50", name: "Nifty 50 Index", assetClass: "EQUITY", basePrice: 22400 },
  { ticker: "BTC-USD", name: "Bitcoin / USD", assetClass: "CRYPTO", basePrice: 64200 },
  { ticker: "ETH-USD", name: "Ethereum / USD", assetClass: "CRYPTO", basePrice: 3120 },
  { ticker: "EUR-USD", name: "Euro / US Dollar", assetClass: "FOREX", basePrice: 1.0852 },
  { ticker: "USD-INR", name: "US Dollar / Indian Rupee", assetClass: "FOREX", basePrice: 83.45 },
  { ticker: "CRUDEOIL", name: "Crude Oil Futures", assetClass: "FUTURES", basePrice: 78.4 },
  { ticker: "GOLD", name: "Gold Futures (10g)", assetClass: "FUTURES", basePrice: 72500 }
];

// Analytical approximations for standard Normal cumulative distribution function (CDF)
export function normalCDF(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.39894228 * Math.exp(-0.5 * x * x);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x >= 0 ? 1 - p : p;
}

// Probability Density Function (PDF) for normal distribution, needed for option Greeks (Gamma, Vega)
export function normalPDF(x: number): number {
  return 0.39894228 * Math.exp(-0.5 * x * x);
}

// Full Black-Scholes formulation
export interface OptionGreeks {
  price: number;
  delta: number;
  gamma: number;
  vega: number;
  theta: number;
}

export function calcBlackScholes(
  spotPrice: number,
  strikePrice: number,
  timeToExpiryDays: number,
  ivPercent: number,
  optionType: "CALL" | "PUT",
  interestRatePercent = 6 // 6% risk-free rate
): OptionGreeks {
  const T = Math.max(0.0001, timeToExpiryDays / 365.25);
  const sigma = ivPercent / 100;
  const r = interestRatePercent / 100;
  const S = spotPrice;
  const K = strikePrice;

  const d1 = (Math.log(S / K) + (r + (sigma * sigma) / 2) * T) / (sigma * Math.sqrt(T));
  const d2 = d1 - sigma * Math.sqrt(T);

  const n_d1 = normalCDF(d1);
  const n_d2 = normalCDF(d2);
  const n_minus_d1 = normalCDF(-d1);
  const n_minus_d2 = normalCDF(-d2);
  const pdf_d1 = normalPDF(d1);

  let price = 0;
  let delta = 0;
  let theta = 0;

  if (optionType === "CALL") {
    price = S * n_d1 - K * Math.exp(-r * T) * n_d2;
    delta = n_d1;
    theta =
      (-(S * pdf_d1 * sigma) / (2 * Math.sqrt(T)) -
        r * K * Math.exp(-r * T) * n_d2) /
      365; // annual / 365 to express per day change
  } else {
    price = K * Math.exp(-r * T) * n_minus_d2 - S * n_minus_d1;
    delta = n_d1 - 1;
    theta =
      (-(S * pdf_d1 * sigma) / (2 * Math.sqrt(T)) +
        r * K * Math.exp(-r * T) * n_minus_d2) /
      365; // annual / 365
  }

  const gamma = pdf_d1 / (S * sigma * Math.sqrt(T));
  const vega = (S * Math.sqrt(T) * pdf_d1) / 100; // change per 1% change in volatility

  return {
    price: Math.max(0.05, price),
    delta,
    gamma,
    vega,
    theta
  };
}

// Generate sound simulated history
export function generateHistoricData(
  ticker: string,
  sampleSize = 100,
  seedShift = 0,
  intervalMinutes = 5
): MarketCandle[] {
  const asset = SUPPORTED_ASSETS.find((a) => a.ticker === ticker) || SUPPORTED_ASSETS[0];
  const candles: MarketCandle[] = [];
  
  let currentPrice = asset.basePrice;
  const scale = ticker.includes("-USD") && ticker.startsWith("EUR") ? 0.001 : currentPrice * 0.015;

  // Simple pseudo-random seed generator
  let state = 12345 + seedShift + ticker.charCodeAt(0) * ticker.charCodeAt(1);
  const nextRand = () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x80000000; // float [0, 1]
  };

  const now = new Date();

  for (let i = sampleSize; i > 0; i--) {
    const time = new Date(now.getTime() - i * intervalMinutes * 60 * 1000); // dynamic intervals
    
    // Simulating drift with high-volatility event simulation (like economic data output)
    const drift = ticker.includes("BTC") ? 0.001 : 0.0001;
    const isVolatileCrashIndex = i === 15 || i === 45 || i === 75; // high volatility event indexes
    const eventFactor = isVolatileCrashIndex ? (nextRand() > 0.4 ? -4.5 : 3.8) : 0;
    
    const change = (nextRand() - 0.485 + drift) * scale + eventFactor * scale;
    const open = currentPrice;
    const close = Math.max(scale * 0.1, open + change);
    
    const noiseHigh = nextRand() * scale * 0.5;
    const noiseLow = nextRand() * scale * 0.5;
    const high = Math.max(open, close) + noiseHigh;
    const low = Math.max(scale * 0.01, Math.min(open, close) - noiseLow);
    const volume = Math.floor(100 * nextRand() * (isVolatileCrashIndex ? 8.2 : 2.5) + 50);

    candles.push({
      timestamp: time.toISOString(),
      open,
      high,
      low,
      close,
      volume
    });
    currentPrice = close;
  }

  // Compute Technical Indicators
  return calculateIndicators(candles);
}

// Calculates standard indicators: EMA (12 & 26), RSI (14), and MACD details on candles
export function calculateIndicators(candles: MarketCandle[]): MarketCandle[] {
  const data = [...candles];
  if (data.length === 0) return data;

  // 1. Calculate EMA 12 and EMA 26
  const getEmaMultiplier = (period: number) => 2 / (period + 1);
  const kShort = getEmaMultiplier(12);
  const kLong = getEmaMultiplier(26);

  let emaShortVal = data[0].close;
  let emaLongVal = data[0].close;

  for (let i = 0; i < data.length; i++) {
    if (i > 0) {
      emaShortVal = data[i].close * kShort + emaShortVal * (1 - kShort);
      emaLongVal = data[i].close * kLong + emaLongVal * (1 - kLong);
    }
    data[i].emaShort = Math.round(emaShortVal * 10000) / 10000;
    data[i].emaLong = Math.round(emaLongVal * 10000) / 10000;
  }

  // 2. Calculate MACD and Signal
  let macdEmaSignal = 0;
  const kSignal = getEmaMultiplier(9);

  for (let i = 0; i < data.length; i++) {
    const macdVal = (data[i].emaShort || 0) - (data[i].emaLong || 0);
    data[i].macd = Math.round(macdVal * 10000) / 10000;

    if (i === 0) {
      macdEmaSignal = macdVal;
    } else {
      macdEmaSignal = macdVal * kSignal + macdEmaSignal * (1 - kSignal);
    }
    data[i].macdSignal = Math.round(macdEmaSignal * 10000) / 10000;
    data[i].macdHist = Math.round((macdVal - macdEmaSignal) * 10000) / 10000;
  }

  // 3. Calculate RSI 14
  const period = 14;
  let avgGain = 0;
  let avgLoss = 0;

  for (let i = 1; i <= period && i < data.length; i++) {
    const diff = data[i].close - data[i - 1].close;
    if (diff > 0) {
      avgGain += diff;
    } else {
      avgLoss += Math.abs(diff);
    }
  }

  avgGain = avgGain / period;
  avgLoss = avgLoss / period;

  if (data.length > period) {
    data[period].rsi = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

    for (let i = period + 1; i < data.length; i++) {
      const change = data[i].close - data[i - 1].close;
      const gain = change > 0 ? change : 0;
      const loss = change < 0 ? Math.abs(change) : 0;

      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;

      data[i].rsi = avgLoss === 0 ? 100 : Math.round((100 - 100 / (1 + avgGain / avgLoss)) * 100) / 100;
    }
  }

  // Initial values before period has RSI of 50
  for (let i = 0; i < Math.min(period, data.length); i++) {
    data[i].rsi = 50;
  }

  return data;
}

// Simulates live price updates adding ticks to the last candle or pushing a new candle
export function getSimulatedNextCandle(
  ticker: string,
  lastCandle: MarketCandle,
  index = 101,
  volatilityBoost = 1
): MarketCandle {
  const asset = SUPPORTED_ASSETS.find((a) => a.ticker === ticker) || SUPPORTED_ASSETS[0];
  const scale = ticker.includes("-USD") && ticker.startsWith("EUR") ? 0.0012 : asset.basePrice * 0.003;
  const isBtc = ticker.includes("BTC");
  
  const randVal = Math.random();
  const drift = isBtc ? 0.001 : 0.0001;
  const change = (randVal - 0.49 + drift) * scale * volatilityBoost;
  
  const open = lastCandle.close;
  const close = Math.max(scale * 0.1, open + change);
  const high = Math.max(open, close) + Math.random() * scale * 0.2;
  const low = Math.max(scale * 0.01, Math.min(open, close) - Math.random() * scale * 0.2);
  const volume = Math.floor(Math.random() * 80 + 30);

  const candleTime = new Date(new Date(lastCandle.timestamp).getTime() + 5 * 60 * 1000);

  return {
    timestamp: candleTime.toISOString(),
    open,
    high,
    low,
    close,
    volume
  };
}
