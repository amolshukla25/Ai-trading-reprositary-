/**
 * SPDX-License-Identifier: Apache-2.0
 */

export type AssetClass = "EQUITY" | "CRYPTO" | "FOREX" | "FUTURES" | "OPTIONS";

export interface MarketCandle {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  // Computed technical indicators
  emaShort?: number;
  emaLong?: number;
  rsi?: number;
  macd?: number;
  macdSignal?: number;
  macdHist?: number;
}

export interface TradePosition {
  id: string;
  asset: string;
  assetClass: AssetClass;
  type: "BUY" | "SELL";
  entryPrice: number;
  currentPrice: number;
  qty: number;
  leverage: number;
  pnl: number;
  timestamp: string;
}

export interface Order {
  id: string;
  asset: string;
  type: "BUY" | "SELL";
  orderType: "MARKET" | "LIMIT" | "SL";
  price?: number;
  qty: number;
  status: "PENDING" | "EXECUTED" | "CANCELLED";
  timestamp: string;
  triggerPrice?: number;
}

export interface OptionLeg {
  id: string;
  type: "CALL" | "PUT";
  action: "BUY" | "SELL";
  strikePrice: number;
  qty: number;
  premium: number;
  impliedVolatility: number; // in percentage, e.g. 15 for 15%
}

export interface PriceAlert {
  id: string;
  asset: string;
  condition: "ABOVE" | "BELOW";
  targetPrice: number;
  status: "ACTIVE" | "TRIGGERED";
  timestamp: string;
}

export interface BrokerConfig {
  apiKey: string;
  apiSecret: string;
  accessToken: string;
  broker: "Zerodha" | "InteractiveBrokers" | "PaperTrading" | "KotakNeo";
  status: "DISCONNECTED" | "CONNECTED_PAPER" | "CONNECTED_LIVE";
  kotakMobile?: string;
  kotakMpin?: string;
  kotakPassword?: string;
  isSandbox?: boolean;
}

export interface RLTrainingMetrics {
  episode: number;
  reward: number;
  epsilon: number;
  loss: number;
  winRate: number;
  netProfitPct: number;
  totalPositions: number;
}

export interface BacktestResults {
  assetName: string;
  initialBalance: number;
  finalBalance: number;
  netProfit: number;
  netProfitPct: number;
  sharpeRatio: number;
  maxDrawdown: number;
  totalTrades: number;
  winRate: number;
  equityCurve: { timestamp: string; balance: number }[];
  trades: {
    id: string;
    type: "BUY" | "SELL";
    entryTime: string;
    exitTime: string;
    entryPrice: number;
    exitPrice: number;
    pnl: number;
    pnlPct: number;
    exitReason: string;
  }[];
}

export interface PatternInsight {
  patternName: string;
  confidence: number; // 0 to 100
  marketPsychology: string;
  trendResolution: "BULLISH" | "BEARISH" | "NEUTRAL";
  actionableStep: string;
  stopLoss: number;
  targetPrice: number;
  timeframeAnalyzed: string;
}
