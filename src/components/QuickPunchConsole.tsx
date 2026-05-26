/**
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import { Zap, TrendingUp, TrendingDown, RefreshCw, CheckCircle, Flame, ShieldAlert, Award } from "lucide-react";

interface QuickPunchConsoleProps {
  currentPrice: number;
  selectedAsset: string;
  assetClass: string;
  isDark: boolean;
  onPlaceTradeSignal: (trade: any) => void;
}

export default function QuickPunchConsole({
  currentPrice,
  selectedAsset,
  assetClass,
  isDark,
  onPlaceTradeSignal
}: QuickPunchConsoleProps) {
  const [tradeType, setTradeType] = useState<"BUY" | "SELL">("BUY");
  const [orderStyle, setOrderStyle] = useState<"MARKET" | "LIMIT">("MARKET");
  const [qty, setQty] = useState<number>(10);
  const [limitPrice, setLimitPrice] = useState<number>(Math.round(currentPrice * 100) / 100);
  const [leverage, setLeverage] = useState<number>(1);
  const [bracketOrders, setBracketOrders] = useState<boolean>(false);
  const [targetMultiplier, setTargetMultiplier] = useState<number>(1.5); // Target TP in %
  const [stopMultiplier, setStopMultiplier] = useState<number>(1.0); // SL in %
  
  // Transient feedback alert
  const [alertMsg, setAlertMsg] = useState<{ text: string; type: "success" | "info" } | null>(null);

  // Sync limit price input when currentPrice updates in MARKET style
  useEffect(() => {
    if (orderStyle === "MARKET") {
      setLimitPrice(Math.round(currentPrice * 100) / 100);
    }
  }, [currentPrice, orderStyle]);

  // Handle Preset Qty clicks
  const handleAddQty = (value: number) => {
    setQty((prev) => Math.max(1, prev + value));
  };

  const handleSetQty = (value: number) => {
    setQty(value);
  };

  // Live calculation of Trade Value
  const rawPrice = orderStyle === "MARKET" ? currentPrice : limitPrice;
  const grossTradeValue = qty * rawPrice;
  const effectiveMarginRequired = grossTradeValue / leverage;

  const isUsd = selectedAsset.includes("USD") || selectedAsset === "GOLD" || selectedAsset === "CRUDEOIL";
  const currencySymbol = isUsd ? "$" : "₹";

  // Handle Action submission
  const handlePunchTrade = () => {
    if (qty <= 0) {
      setAlertMsg({ text: "Error: Please enter a valid trading quantity.", type: "info" });
      return;
    }

    const tradeId = "PUNCH-" + Math.floor(100000 + Math.random() * 900000);
    const entryPrice = Math.round(rawPrice * 100) / 100;
    
    // Auto calculate stop loss and target profit if bracket enabled
    const directionSign = tradeType === "BUY" ? 1 : -1;
    const computedTP = bracketOrders 
      ? Math.round(entryPrice * (1 + (targetMultiplier / 100) * directionSign) * 100) / 100
      : undefined;
    const computedSL = bracketOrders
      ? Math.round(entryPrice * (1 - (stopMultiplier / 100) * directionSign) * 100) / 100
      : undefined;

    const mockTrade = {
      id: tradeId,
      asset: selectedAsset,
      assetClass: assetClass,
      type: tradeType,
      entryPrice: entryPrice,
      qty: qty,
      leverage: leverage,
      orderStyle: orderStyle,
      takeProfit: computedTP,
      stopLoss: computedSL,
      timestamp: new Date().toISOString()
    };

    // Bubble up to trigger plotted markers on chart and save to parent orderbook states!
    onPlaceTradeSignal(mockTrade);

    // Show beautiful success notification
    setAlertMsg({
      text: `Tactile Punch Executed! ${tradeType} ${qty} units of ${selectedAsset} at ${currencySymbol}${entryPrice.toLocaleString()} (${orderStyle} order)`,
      type: "success"
    });

    // Auto clear alert message
    setTimeout(() => {
      setAlertMsg(null);
    }, 4500);
  };

  return (
    <div
      id="quick-punch-trading-desk"
      className="p-5 rounded-2xl border border-[#1b2529] bg-[#0c1012]/80 backdrop-blur-md flex flex-col gap-4 relative overflow-hidden shadow-glow-soothing"
    >
      {/* Decorative neon streak for tactile depth */}
      <div 
        className={`absolute top-0 left-0 right-0 h-[3px] transition-all duration-300 ${
          tradeType === "BUY" ? "bg-emerald-500 shadow-[0_1px_8px_#10b981]" : "bg-rose-500 shadow-[0_1px_8px_#f43f5e]"
        }`}
      />

      {/* Header section */}
      <div className="flex items-center justify-between border-b pb-3 border-[#1c2429]">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${tradeType === "BUY" ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
            <Zap className="w-4 h-4 animate-bounce" />
          </div>
          <div>
            <h4 className="font-sans font-extrabold text-xs text-white uppercase tracking-wider leading-none">
              INSTANT QUICK-PUNCH DESK
            </h4>
            <span className="text-[9px] font-mono text-zinc-500 uppercase font-black uppercase tracking-widest block mt-0.5">
              Rapid Execution Engine — {selectedAsset}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5 bg-[#141c20] px-2.5 py-1 rounded-lg border border-[#27343a]">
          <span className="text-[9px] font-mono text-zinc-400 font-bold uppercase">LOCKED RATE:</span>
          <span className="text-xs font-mono font-black text-amber-400">
            {currencySymbol}{currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Main Form Fields */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        
        {/* Long/Short Bid Toggle (Col span 3) */}
        <div className="md:col-span-3 flex flex-col h-full justify-between gap-1.5">
          <label className="text-[9.5px] font-mono font-black uppercase tracking-wider text-[#718a93] block">
            Position Direction
          </label>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#141c20] border border-[#27343a]">
            <button
              id="btn-punch-buy"
              onClick={() => setTradeType("BUY")}
              className={`py-2 px-1 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-all duration-200 cursor-pointer ${
                tradeType === "BUY"
                  ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-black shadow-[0_0_8px_rgba(52,211,153,0.15)]"
                  : "border border-transparent text-zinc-400 hover:text-white"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[8.5px] font-mono font-black uppercase tracking-wider leading-none">BUY LONG</span>
            </button>
            <button
              id="btn-punch-sell"
              onClick={() => setTradeType("SELL")}
              className={`py-2 px-1 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-all duration-200 cursor-pointer ${
                tradeType === "SELL"
                  ? "bg-rose-500/15 border border-rose-500/40 text-rose-400 font-black shadow-[0_0_8px_rgba(244,114,182,0.15)]"
                  : "border border-transparent text-zinc-400 hover:text-white"
              }`}
            >
              <TrendingDown className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[8.5px] font-mono font-black uppercase tracking-wider leading-none">SELL SHORT</span>
            </button>
          </div>
        </div>

        {/* Entry Parameters (Col span 5) */}
        <div className="md:col-span-5 flex flex-col gap-3">
          {/* Quantity selector */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[9.5px] font-mono font-black uppercase tracking-wider text-[#718a93]">
                Order Deal Quantity
              </label>
              <div className="flex gap-1">
                {[5, 25, 100, 500].map((v) => (
                  <button
                    key={v}
                    onClick={() => handleSetQty(v)}
                    className="text-[8.5px] font-mono px-1.5 py-0.5 rounded bg-[#141c20] hover:bg-[#1d272b] border border-[#27343a] text-[#cfd9df] cursor-pointer"
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => handleAddQty(-10)}
                className="px-2.5 py-1.5 bg-[#141c20] hover:bg-[#1d272b] border border-[#27343a] text-zinc-400 font-mono text-xs font-black rounded-lg cursor-pointer"
              >
                -10
              </button>
              <input
                id="inp-punch-qty"
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="flex-1 bg-[#141c20] border border-[#27343a] focus:border-amber-500 focus:outline-none p-1.5 rounded-lg text-xs font-mono font-black text-center text-white"
              />
              <button
                onClick={() => handleAddQty(10)}
                className="px-2.5 py-1.5 bg-[#141c20] hover:bg-[#1d272b] border border-[#27343a] text-zinc-400 font-mono text-xs font-black rounded-lg cursor-pointer"
              >
                +10
              </button>
            </div>
          </div>

          {/* Order type switches & Price Inputs */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[8.5px] font-mono font-bold uppercase tracking-wider text-zinc-500 block mb-1">
                Order Type
              </label>
              <div className="grid grid-cols-2 p-0.5 rounded-md bg-[#141c20] border border-[#27343a]">
                <button
                  onClick={() => setOrderStyle("MARKET")}
                  className={`py-1 text-[8px] font-mono font-black uppercase rounded ${
                    orderStyle === "MARKET" ? "bg-neutral-800 text-white shadow-inner" : "text-zinc-400 hover:text-white"
                  } cursor-pointer`}
                >
                  MKT
                </button>
                <button
                  onClick={() => setOrderStyle("LIMIT")}
                  className={`py-1 text-[8px] font-mono font-black uppercase rounded ${
                    orderStyle === "LIMIT" ? "bg-neutral-800 text-white shadow-inner" : "text-zinc-400 hover:text-white"
                  } cursor-pointer`}
                >
                  LIMIT
                </button>
              </div>
            </div>

            <div>
              <label className="text-[8.5px] font-mono font-bold uppercase tracking-wider text-zinc-500 block mb-1">
                Execution Price
              </label>
              <input
                id="inp-punch-price"
                type="number"
                value={limitPrice}
                disabled={orderStyle === "MARKET"}
                step={0.05}
                onChange={(e) => setLimitPrice(Number(e.target.value))}
                className="w-full bg-[#141c20] border border-[#27343a] focus:border-amber-500 focus:outline-none p-1.5 rounded-lg text-xs font-mono font-bold text-center text-white disabled:opacity-30 disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Protection & Bracket (Col span 4) */}
        <div className="md:col-span-4 flex flex-col gap-2 p-3.5 rounded-xl bg-[#141c20]/50 border border-[#27343a] font-mono text-xs text-[#cfd9df]">
          <div className="flex justify-between items-center border-b border-[#27343a] pb-1.5 mb-1.5">
            <span className="text-[9px] font-black uppercase tracking-wider text-zinc-400 flex items-center gap-1">
              <Award className="w-3 h-3 text-emerald-400" /> Auto stop protection
            </span>
            <input
              type="checkbox"
              checked={bracketOrders}
              onChange={(e) => setBracketOrders(e.target.checked)}
              className="accent-amber-500 cursor-pointer h-3 w-3"
            />
          </div>

          {bracketOrders ? (
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-[8px] text-zinc-400 uppercase font-bold leading-none">
                <span>Target Profit (TP %):</span>
                <span className="text-emerald-400">+{targetMultiplier}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="5"
                step="0.1"
                value={targetMultiplier}
                onChange={(e) => setTargetMultiplier(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />

              <div className="flex justify-between text-[8px] text-zinc-400 uppercase font-bold leading-none mt-1">
                <span>Stop Loss (SL %):</span>
                <span className="text-rose-400">-{stopMultiplier}%</span>
              </div>
              <input
                type="range"
                min="0.3"
                max="3"
                step="0.1"
                value={stopMultiplier}
                onChange={(e) => setStopMultiplier(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </div>
          ) : (
            <div className="text-[9px] text-zinc-500 leading-normal flex flex-col items-center justify-center py-4 text-center">
              <span>Risk Management parameters are currently inactive.</span>
              <button 
                type="button"
                onClick={() => setBracketOrders(true)} 
                className="text-amber-500/80 hover:text-amber-400 underline mt-1.5 font-bold animate-pulse cursor-pointer"
              >
                Activate TP/SL Bracket OCO
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Leverage Slider block (For expanded margins!) */}
      <div className="mt-1 p-3.5 rounded-xl bg-[#141c20]/40 border border-[#1b2529] font-mono">
        <div className="flex justify-between text-[9px] uppercase tracking-wider font-extrabold mb-1 bg-[#141c20] p-1.5 rounded border border-[#27343a]/40">
          <span className="text-zinc-400 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-500" /> Capital Leverage Multiplier
          </span>
          <span className={`${leverage > 1 ? "text-amber-400" : "text-zinc-500"} font-black`}>
            {leverage > 1 ? `${leverage}x Highly Leveraged` : "1x Spot Account"}
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-zinc-500 font-bold shrink-0 font-mono">1x</span>
          <input
            type="range"
            min="1"
            max="50"
            step="1"
            value={leverage}
            onChange={(e) => setLeverage(Number(e.target.value))}
            className="flex-1 accent-amber-500 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-[10px] text-zinc-400 font-black shrink-0 font-mono">50x</span>
        </div>
      </div>

      {/* Bottom Action Strip */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mt-2 pt-3 border-t border-[#1c2429]">
        
        {/* Estimated deal costs */}
        <div className="font-mono text-xs flex flex-wrap gap-4 items-center">
          <div className="bg-[#141c20]/60 p-2 rounded-xl border border-[#27343a]/50 flex flex-col justify-center min-w-[120px]">
            <span className="text-[8px] text-zinc-500 uppercase font-black leading-tight">Deal Exposure:</span>
            <span className="text-xs font-black text-white mt-0.5">
              {currencySymbol}{grossTradeValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="bg-[#141c20]/60 p-2 rounded-xl border border-[#27343a]/50 flex flex-col justify-center min-w-[120px]">
            <span className="text-[8px] text-zinc-500 uppercase font-black leading-tight">Margin Required:</span>
            <span className="text-xs font-black text-emerald-400 mt-0.5">
              {currencySymbol}{effectiveMarginRequired.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Tactical execution punch trigger button */}
        <button
          id="btn-trigger-instant-punch"
          onClick={handlePunchTrade}
          className={`px-8 py-3.5 font-sans font-black uppercase text-xs tracking-widest transition-all duration-300 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md ${
            tradeType === "BUY"
              ? "bg-gradient-to-r from-emerald-500 to-[#10b981] text-black hover:brightness-110 active:scale-95 shadow-emerald-500/10"
              : "bg-gradient-to-r from-rose-500 to-[#fb7185] text-white hover:brightness-110 active:scale-95 shadow-rose-500/10"
          }`}
        >
          <Zap className="w-4 h-4 text-current animate-pulse shrink-0" />
          Punch {tradeType === "BUY" ? "Instant Buy" : "Instant Short"} Order
        </button>

      </div>

      {/* Embedded non-blocking high-fidelity Alert message */}
      {alertMsg && (
        <div
          id="transient-punch-alert-banner"
          className={`absolute bottom-3 left-3 right-3 p-3.5 rounded-xl border-2 flex items-center gap-2.5 font-mono text-[10.5px] font-bold uppercase cursor-pointer animate-fade-in z-50 shadow-lg ${
            alertMsg.type === "success"
              ? "bg-emerald-950/90 border-emerald-500/50 text-emerald-400 backdrop-blur"
              : "bg-[#141c20]/95 border-[#27343a] text-amber-400 backdrop-blur"
          }`}
          onClick={() => setAlertMsg(null)}
        >
          {alertMsg.type === "success" ? (
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400 animate-bounce" />
          ) : (
            <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400 animate-pulse" />
          )}
          <span className="flex-1 text-left leading-normal">{alertMsg.text}</span>
          <span className="text-[8px] opacity-40 shrink-0 uppercase tracking-widest font-black">Click to close</span>
        </div>
      )}

    </div>
  );
}
