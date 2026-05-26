/**
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from "react";
import { TradePosition, BrokerConfig } from "../types";
import { ShieldCheck, ServerCrash, RefreshCw, Layers } from "lucide-react";

import BuySellPanel from "./BuySellPanel";
import OpenPositions from "./OpenPositions";
import OrderHistory from "./OrderHistory";
import RiskSettings from "./RiskSettings";

interface BrokerageGatewayProps {
  currentPrice: number;
  selectedAsset: string;
  selectedAssetClass: any;
  isDark: boolean;
  onPlaceTradeSignal?: (trade: any) => void;
  onPositionsChange?: (posList: TradePosition[]) => void;
  latestPunchedTrade?: any;
  activePositions: TradePosition[];
  setActivePositions: React.Dispatch<React.SetStateAction<TradePosition[]>>;
}

interface TradeRecord {
  trade_id: string;
  symbol: string;
  side: string;
  qty: number;
  entry_price: number;
  exit_price?: number | null;
  pnl: number;
  timestamp: string;
}

export default function BrokerageGateway({
  currentPrice,
  selectedAsset,
  selectedAssetClass,
  isDark,
  onPlaceTradeSignal,
  onPositionsChange,
  latestPunchedTrade,
  activePositions,
  setActivePositions
}: BrokerageGatewayProps) {
  
  // 1. Core State
  const [tradesHistory, setTradesHistory] = useState<TradeRecord[]>([]);
  const [sessionClosedPnl, setSessionClosedPnl] = useState<number>(0);
  const [isLoadingTrades, setIsLoadingTrades] = useState(false);

  // 2. Risk Management parameters
  const [stopLossPoints, setStopLossPoints] = useState<number>(15);
  const [targetPoints, setTargetPoints] = useState<number>(40);
  const [trailingPoints, setTrailingPoints] = useState<number>(5);
  const [maxDailyLoss, setMaxDailyLoss] = useState<number>(10000);

  // Store highest/lowest price reached for trailing stop loss calculations
  const highestPrices = useRef<{ [key: string]: number }>({});

  // Fetch persistent trade logs from SQLite/JSON PostgreSQL-mimic tables on load
  const loadTradesHistory = async () => {
    setIsLoadingTrades(true);
    try {
      const res = await fetch("/api/trades");
      const data = await res.json();
      if (data.success && data.trades) {
        setTradesHistory(data.trades);
        
        // Compute current session closed P&L dynamically from logs
        const closedSum = data.trades.reduce((sum: number, t: TradeRecord) => {
          return sum + (t.exit_price ? (t.pnl || 0) : 0);
        }, 0);
        setSessionClosedPnl(closedSum);
      }
    } catch (err) {
      console.error("Failed to fetch trade history logs:", err);
    } finally {
      setIsLoadingTrades(false);
    }
  };

  useEffect(() => {
    loadTradesHistory();
  }, []);

  // Compute total active risk / daily loss incurred (closed trades P&L + current floating open P&L)
  const floatingPnl = useMemo(() => {
    return activePositions.reduce((acc, pos) => acc + (pos.pnl || 0), 0);
  }, [activePositions]);

  const totalDailyLossIncurred = useMemo(() => {
    return sessionClosedPnl + floatingPnl;
  }, [sessionClosedPnl, floatingPnl]);

  const isRiskLimitHit = totalDailyLossIncurred <= -maxDailyLoss;

  // Mass square-off if risk limit is breached
  useEffect(() => {
    if (isRiskLimitHit && activePositions.length > 0) {
      console.warn("RISK WARNING: Dynamic Daily Loss limit hit! Auto exiting all positions.");
      activePositions.forEach((pos) => {
        handleSquareOff(pos.id, "MAX LOSS BREACH AUTO-EXIT");
      });
    }
  }, [isRiskLimitHit, activePositions]);

  // Handle incoming quick-punch / chart triggers
  useEffect(() => {
    if (latestPunchedTrade && latestPunchedTrade.id) {
      setActivePositions((prev) => {
        const alreadyExists = prev.some((pos) => pos.id === latestPunchedTrade.id);
        if (alreadyExists) return prev;
        
        const newPosItem: TradePosition = {
          id: latestPunchedTrade.id,
          asset: latestPunchedTrade.asset,
          assetClass: latestPunchedTrade.assetClass || "EQUITY",
          type: latestPunchedTrade.type,
          entryPrice: latestPunchedTrade.entryPrice,
          currentPrice: latestPunchedTrade.entryPrice,
          qty: latestPunchedTrade.qty,
          leverage: latestPunchedTrade.leverage || 1,
          pnl: 0,
          timestamp: latestPunchedTrade.timestamp || new Date().toISOString()
        };
        return [newPosItem, ...prev];
      });
    }
  }, [latestPunchedTrade]);

  // Bubble up active positions to App for chart visualizations
  useEffect(() => {
    if (onPositionsChange) {
      onPositionsChange(activePositions);
    }
  }, [activePositions]);

  // Real-time tick simulator doing pricing jitter and checking structural risk indicators
  useEffect(() => {
    const interval = setInterval(() => {
      if (activePositions.length === 0) return;

      setActivePositions((prev) => {
        const updated = prev.map((pos) => {
          let updatedPrice = pos.currentPrice;
          
          if (pos.asset === selectedAsset) {
            // Jitter around current price
            const noise = (Math.random() - 0.5) * 0.0004 * currentPrice;
            updatedPrice = currentPrice + noise;
          } else {
            // Passive asset jitter
            const noise = (Math.random() - 0.5) * 0.0003 * pos.entryPrice;
            updatedPrice = pos.currentPrice + noise;
          }

          updatedPrice = Math.round(updatedPrice * 100) / 100;
          const direction = pos.type === "BUY" ? 1 : -1;
          const priceDiff = updatedPrice - pos.entryPrice;
          const pointDiff = priceDiff * direction;
          const currentPnl = priceDiff * pos.qty * direction;

          // Compute Trailing Stop Loss metrics
          if (!highestPrices.current[pos.id]) {
            highestPrices.current[pos.id] = pointDiff;
          } else {
            highestPrices.current[pos.id] = Math.max(highestPrices.current[pos.id], pointDiff);
          }

          const highestPointsGained = highestPrices.current[pos.id];

          // 1. Check Stop Loss trigger (points)
          if (stopLossPoints > 0 && pointDiff <= -stopLossPoints) {
            setTimeout(() => handleSquareOff(pos.id, `SL TRIGGERED (-${stopLossPoints} PTS)`), 10);
          }
          // 2. Check Take Profit target (points)
          else if (targetPoints > 0 && pointDiff >= targetPoints) {
            setTimeout(() => handleSquareOff(pos.id, `TP TARGET HIT (+${targetPoints} PTS)`), 10);
          }
          // 3. Check Trailing Stop Loss trigger
          else if (
            trailingPoints > 0 && 
            highestPointsGained >= trailingPoints && 
            (highestPointsGained - pointDiff) >= trailingPoints
          ) {
            setTimeout(() => handleSquareOff(pos.id, `TSL HIT (TRAILED FROM +${highestPointsGained.toFixed(1)} PTS)`), 10);
          }

          return {
            ...pos,
            currentPrice: updatedPrice,
            pnl: Math.round(currentPnl * 100) / 100
          };
        });

        return updated;
      });
    }, 380);

    return () => clearInterval(interval);
  }, [currentPrice, selectedAsset, activePositions, stopLossPoints, targetPoints, trailingPoints]);

  // Hook for handling orders successfully placed in BuySellPanel child
  const handleAddNewTrade = (kiteTrade: any) => {
    const newPos: TradePosition = {
      id: kiteTrade.trade_id || `POS-${Date.now()}`,
      asset: kiteTrade.symbol,
      assetClass: "EQUITY",
      type: kiteTrade.side,
      entryPrice: kiteTrade.entry_price,
      currentPrice: kiteTrade.entry_price,
      qty: kiteTrade.qty,
      leverage: 1,
      pnl: 0,
      timestamp: new Date().toISOString()
    };

    setActivePositions((prev) => [newPos, ...prev]);
    loadTradesHistory(); // Refresh table logs
    if (onPlaceTradeSignal) onPlaceTradeSignal(newPos);
  };

  // Square off position (Exit) with opposite orders triggered on simulated Zerodha Kite
  const handleSquareOff = async (posId: string, exitTriggerReason = "MANUAL SQUARE-OFF") => {
    const target = activePositions.find((p) => p.id === posId);
    if (!target) return;

    // Send the opposite order automatically via Broker API
    const oppositeSide = target.type === "BUY" ? "SELL" : "BUY";
    try {
      // 1. Fire opposite transaction to Zerodha Kite Connector
      await fetch("/api/zerodha/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exchange: target.asset.includes("NIFTY") || target.asset.includes("SENSEX") ? "NFO" : "NSE",
          tradingsymbol: target.asset,
          transaction_type: oppositeSide,
          quantity: target.qty,
          order_type: "MARKET"
        })
      });

      // 2. Save completed trade record log (exit_price, final pnl, etc.)
      await fetch("/api/trades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: target.asset,
          side: target.type, // Log actual original side
          qty: target.qty,
          entry_price: target.entryPrice,
          exit_price: target.currentPrice,
          pnl: target.pnl
        })
      });

      // Clean reference maps
      delete highestPrices.current[posId];

      // Remove from active lists
      setActivePositions((prev) => prev.filter((p) => p.id !== posId));

      // Reload databases logs to sync Realized Profit summaries
      loadTradesHistory();

    } catch (err) {
      console.error("Failed to square off trade via Kite broker server:", err);
      // Fallback local cleanup
      setActivePositions((prev) => prev.filter((p) => p.id !== posId));
    }
  };

  return (
    <div className="space-y-6">
      {/* Risk Management Settings Controls */}
      <RiskSettings
        isDark={isDark}
        stopLossPoints={stopLossPoints}
        setStopLossPoints={setStopLossPoints}
        targetPoints={targetPoints}
        setTargetPoints={setTargetPoints}
        trailingPoints={trailingPoints}
        setTrailingPoints={setTrailingPoints}
        maxDailyLoss={maxDailyLoss}
        setMaxDailyLoss={setMaxDailyLoss}
        dailyLossIncurred={totalDailyLossIncurred}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Buy / Sell Form with Custom option selection */}
        <div className="xl:col-span-4 h-full">
          <BuySellPanel
            currentPrice={currentPrice}
            selectedAsset={selectedAsset}
            isDark={isDark}
            onTradePlaced={handleAddNewTrade}
            isRiskFrozen={isRiskLimitHit}
          />
        </div>

        {/* Live Positions List and Table logs underneath */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          <OpenPositions
            positions={activePositions}
            onExitPosition={(id) => handleSquareOff(id, "USER CLICK EXIT")}
            isDark={isDark}
          />

          <OrderHistory
            trades={tradesHistory}
            isDark={isDark}
          />
        </div>
      </div>
    </div>
  );
}
