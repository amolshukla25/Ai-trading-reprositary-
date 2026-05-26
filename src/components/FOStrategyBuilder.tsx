/**
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { OptionLeg } from "../types";
import { calcBlackScholes } from "../utils/marketDataGenerator";
import { Plus, Trash2, ArrowUpRight, TrendingUp, HelpCircle, RefreshCw } from "lucide-react";

interface FOStrategyBuilderProps {
  underlyingPrice: number;
  isDark: boolean;
}

export default function FOStrategyBuilder({ underlyingPrice, isDark }: FOStrategyBuilderProps) {
  // Option legs matrix state
  const [legs, setLegs] = useState<OptionLeg[]>([
    { id: "leg-1", type: "CALL", action: "BUY", strikePrice: Math.round(underlyingPrice / 100) * 100, qty: 50, premium: 140, impliedVolatility: 15 },
    { id: "leg-2", type: "CALL", action: "SELL", strikePrice: Math.round(underlyingPrice / 100) * 100 + 200, qty: 50, premium: 52, impliedVolatility: 15 }
  ]);

  // Form states for adding new custom legs
  const [newType, setNewType] = useState<"CALL" | "PUT">("CALL");
  const [newAction, setNewAction] = useState<"BUY" | "SELL">("BUY");
  const [newStrike, setNewStrike] = useState<number>(Math.round(underlyingPrice / 100) * 100);
  const [newQty, setNewQty] = useState<number>(50);
  const [newIV, setNewIV] = useState<number>(15);

  // Black-Scholes auto-premium fetch helper
  const resolvedPremium = useMemo(() => {
    const res = calcBlackScholes(underlyingPrice, newStrike, 30, newIV, newType);
    return Math.round(res.price * 100) / 100;
  }, [underlyingPrice, newStrike, newIV, newType]);

  // Adding a leg
  const handleAddLeg = () => {
    const id = `leg-${Date.now()}`;
    setLegs([
      ...legs,
      {
        id,
        type: newType,
        action: newAction,
        strikePrice: newStrike,
        qty: newQty,
        premium: resolvedPremium,
        impliedVolatility: newIV
      }
    ]);
  };

  const handleRemoveLeg = (id: string) => {
    setLegs(legs.filter((l) => l.id !== id));
  };

  // Pre-configured F&O Strategy Presets
  const applyPreset = (preset: "BULL_CALL" | "BEAR_PUT" | "STRADDLE" | "IRON_CONDOR") => {
    const roundedSpot = Math.round(underlyingPrice / 100) * 100;
    
    switch (preset) {
      case "BULL_CALL":
        setLegs([
          { id: "b1", type: "CALL", action: "BUY", strikePrice: roundedSpot, qty: 50, premium: 125, impliedVolatility: 15 },
          { id: "b2", type: "CALL", action: "SELL", strikePrice: roundedSpot + 200, qty: 50, premium: 45, impliedVolatility: 15 }
        ]);
        break;
      case "BEAR_PUT":
        setLegs([
          { id: "bp1", type: "PUT", action: "BUY", strikePrice: roundedSpot, qty: 50, premium: 110, impliedVolatility: 15 },
          { id: "bp2", type: "PUT", action: "SELL", strikePrice: roundedSpot - 200, qty: 50, premium: 38, impliedVolatility: 15 }
        ]);
        break;
      case "STRADDLE":
        // At-the-money Buy Straddle (Vol long play)
        setLegs([
          { id: "st1", type: "CALL", action: "BUY", strikePrice: roundedSpot, qty: 50, premium: 125, impliedVolatility: 15 },
          { id: "st2", type: "PUT", action: "BUY", strikePrice: roundedSpot, qty: 50, premium: 110, impliedVolatility: 15 }
        ]);
        break;
      case "IRON_CONDOR":
        // Complex 4-legged risk-defined income play
        setLegs([
          { id: "ic1", type: "PUT", action: "BUY", strikePrice: roundedSpot - 400, qty: 50, premium: 15, impliedVolatility: 15 },
          { id: "ic2", type: "PUT", action: "SELL", strikePrice: roundedSpot - 200, qty: 50, premium: 48, impliedVolatility: 15 },
          { id: "ic3", type: "CALL", action: "SELL", strikePrice: roundedSpot + 200, qty: 50, premium: 52, impliedVolatility: 15 },
          { id: "ic4", type: "CALL", action: "BUY", strikePrice: roundedSpot + 400, qty: 50, premium: 12, impliedVolatility: 15 }
        ]);
        break;
    }
  };

  // 1. Math formulas for Option Greeks aggregation
  const aggregates = useMemo(() => {
    let portfolioDelta = 0;
    let portfolioGamma = 0;
    let portfolioVega = 0;
    let portfolioTheta = 0;
    let totalPremiumCost = 0;

    legs.forEach((l) => {
      // Calculate individual Greeks via Black-Scholes
      const greeks = calcBlackScholes(underlyingPrice, l.strikePrice, 30, l.impliedVolatility, l.type);
      const sign = l.action === "BUY" ? 1 : -1;
      const multiplier = l.qty * sign;

      portfolioDelta += greeks.delta * multiplier;
      portfolioGamma += greeks.gamma * multiplier;
      portfolioVega += greeks.vega * multiplier;
      portfolioTheta += greeks.theta * multiplier;

      totalPremiumCost += l.premium * l.qty * (l.action === "BUY" ? 1 : -1);
    });

    return {
      delta: Math.round(portfolioDelta * 100) / 100,
      gamma: Math.round(portfolioGamma * 100000) / 100000,
      vega: Math.round(portfolioVega * 100) / 100,
      theta: Math.round(portfolioTheta * 100) / 100,
      netPremium: totalPremiumCost
    };
  }, [legs, underlyingPrice]);

  // 2. Math formulation to compute payoff values across a price interval
  // Returns P&L at EXPRY for any hypothetical spot price S
  const calculatePayoffAtExpiry = (mockSpot: number) => {
    let netPnL = 0;
    legs.forEach((l) => {
      let legPayout = 0;
      if (l.type === "CALL") {
        legPayout = Math.max(0, mockSpot - l.strikePrice);
      } else {
        legPayout = Math.max(0, l.strikePrice - mockSpot);
      }

      // If BUY: payed premium upfront, we gain payout. If SELL: collected premium upfront, we payout obligation.
      const multiplier = l.action === "BUY" ? 1 : -1;
      const legPnL = (legPayout - l.premium) * l.qty * multiplier;
      netPnL += legPnL;
    });
    return netPnL;
  };

  // Generate range of prices for our payoff line chart centered around spot
  const payoffData = useMemo(() => {
    const dataPoints: { spot: number; pnl: number }[] = [];
    const minRangeSpot = underlyingPrice * 0.90;
    const maxRangeSpot = underlyingPrice * 1.10;
    const step = (maxRangeSpot - minRangeSpot) / 100;

    for (let currentSpot = minRangeSpot; currentSpot <= maxRangeSpot; currentSpot += step) {
      dataPoints.push({
        spot: Math.round(currentSpot),
        pnl: calculatePayoffAtExpiry(currentSpot)
      });
    }

    return dataPoints;
  }, [legs, underlyingPrice]);

  // Mathematical Strategy analysis values: Max Profit, Max Loss, and Breakeven spots
  const metrics = useMemo(() => {
    const pnls = payoffData.map((d) => d.pnl);
    const maxProfitVal = Math.max(...pnls);
    const maxLossVal = Math.min(...pnls);

    // Find approximate crossing spots where PnL transitions from Negative to Positive
    const breakEvens: number[] = [];
    for (let i = 1; i < payoffData.length; i++) {
      const p1 = payoffData[i - 1];
      const p2 = payoffData[i];
      if ((p1.pnl < 0 && p2.pnl >= 0) || (p1.pnl >= 0 && p2.pnl < 0)) {
        // Linear interpolation to find the exact zero-cross spot
        const slope = (p2.pnl - p1.pnl) / (p2.spot - p1.spot);
        const zeroSpot = p1.spot - p1.pnl / (slope || 1);
        breakEvens.push(Math.round(zeroSpot));
      }
    }

    return {
      maxProfit: maxProfitVal > 150000 ? "UNCAPPED (INFINITE)" : `₹${Math.round(maxProfitVal).toLocaleString()}`,
      maxLoss: maxLossVal < -150000 ? "UNCAPPED" : `₹${Math.abs(Math.round(maxLossVal)).toLocaleString()}`,
      breakEvens: breakEvens.length > 0 ? breakEvens.map((b) => `₹${b}`).join(", ") : "None Detected"
    };
  }, [payoffData]);

  // SVG Render scales
  const plotWidth = 720;
  const plotHeight = 220;

  const minPnl = useMemo(() => {
    const minVal = Math.min(...payoffData.map((d) => d.pnl));
    return Math.min(-1500, minVal * 1.15);
  }, [payoffData]);

  const maxPnl = useMemo(() => {
    const maxVal = Math.max(...payoffData.map((d) => d.pnl));
    return Math.max(1500, maxVal * 1.15);
  }, [payoffData]);

  const pnlSpan = maxPnl - minPnl || 1;

  const getPlotX = (spotVal: number) => {
    const minSpot = underlyingPrice * 0.90;
    const maxSpot = underlyingPrice * 1.10;
    return ((spotVal - minSpot) / (maxSpot - minSpot)) * plotWidth;
  };

  const getPlotY = (pnlVal: number) => {
    // scale from [minPnl, maxPnl] to pixel coordinates [height, 0]
    return plotHeight - ((pnlVal - minPnl) / pnlSpan) * (plotHeight - 20) - 10;
  };

  // Aggregate line points
  const linePoints = useMemo(() => {
    return payoffData.map((d) => `${getPlotX(d.spot)},${getPlotY(d.pnl)}`).join(" ");
  }, [payoffData, minPnl, maxPnl]);

  // Generate shaded area polygons for green (profit) and red (loss) zones
  const shadedAreas = useMemo(() => {
    const points = payoffData;
    if (points.length === 0) return null;

    const zeroY = getPlotY(0);

    // We can slice line segments and create actual filled paths
    let positivePath = `M ${getPlotX(points[0].spot)} ${zeroY} `;
    let negativePath = `M ${getPlotX(points[0].spot)} ${zeroY} `;

    points.forEach((p) => {
      const x = getXCoordinate(p.spot);
      const y = getPlotY(p.pnl);

      if (p.pnl >= 0) {
        positivePath += `L ${x} ${y} `;
        negativePath += `L ${x} ${zeroY} `;
      } else {
        positivePath += `L ${x} ${zeroY} `;
        negativePath += `L ${x} ${y} `;
      }
    });

    positivePath += `L ${getPlotX(points[points.length - 1].spot)} ${zeroY} Z`;
    negativePath += `L ${getPlotX(points[points.length - 1].spot)} ${zeroY} Z`;

    function getXCoordinate(spotVal: number) {
      return getPlotX(spotVal);
    }

    return { positivePath, negativePath };
  }, [payoffData, minPnl, maxPnl]);

  return (
    <div className={`p-6 border-2 transition-all ${
      isDark 
        ? "bg-neutral-950 border-neutral-800 text-neutral-200" 
        : "bg-white border-neutral-900 text-neutral-950"
    }`} id="strategy-builder-card">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-3">
        <div>
          <span className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-neutral-500">DERIVATIVES TRADING WORKSPACE</span>
          <h2 className="text-xl font-mono tracking-tight font-black uppercase">F&O VISUAL STRATEGY BUILDER</h2>
        </div>

        {/* Preset Strategies Shortcuts */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 border border-neutral-800/40">
          <span className="font-mono text-[10px] font-black uppercase tracking-[0.2em] px-2 text-neutral-500">PRESETS:</span>
          <button
            onClick={() => applyPreset("BULL_CALL")}
            className={`px-3 py-1 font-black font-mono text-[9px] uppercase tracking-wider border cursor-pointer ${isDark ? "bg-neutral-900 border-neutral-850 text-white hover:bg-neutral-800" : "bg-neutral-100 border-neutral-300 text-black hover:bg-neutral-200"}`}
          >
            Bull Call Spread
          </button>
          <button
            onClick={() => applyPreset("BEAR_PUT")}
            className={`px-3 py-1 font-black font-mono text-[9px] uppercase tracking-wider border cursor-pointer ${isDark ? "bg-neutral-900 border-neutral-850 text-white hover:bg-neutral-800" : "bg-neutral-100 border-neutral-300 text-black hover:bg-neutral-200"}`}
          >
            Bear Put Spread
          </button>
          <button
            onClick={() => applyPreset("STRADDLE")}
            className={`px-3 py-1 font-black font-mono text-[9px] uppercase tracking-wider border cursor-pointer ${isDark ? "bg-neutral-900 border-neutral-850 text-white hover:bg-neutral-800" : "bg-neutral-100 border-neutral-300 text-black hover:bg-neutral-200"}`}
          >
            Long Straddle
          </button>
          <button
            onClick={() => applyPreset("IRON_CONDOR")}
            className={`px-3 py-1 font-black font-mono text-[9px] uppercase tracking-wider border cursor-pointer ${isDark ? "bg-neutral-900 border-neutral-850 text-white hover:bg-neutral-800" : "bg-neutral-100 border-neutral-300 text-black hover:bg-neutral-200"}`}
          >
            Iron Condor
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SVG Payoff Curves Chart */}
        <div className="lg:col-span-8 flex flex-col justify-between">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-neutral-500">PAYOFF AT EXPIRY DIAGRAM</span>
            <div className="flex gap-4 font-mono text-[10px]">
              <span className="flex items-center gap-1 text-emerald-500 font-black">
                <span className="w-2.5 h-2.5 bg-emerald-500/10 border-2 border-emerald-500 rounded-none"></span>
                PROFIT ZONE
              </span>
              <span className="flex items-center gap-1 text-rose-500 font-black">
                <span className="w-2.5 h-2.5 bg-rose-500/10 border-2 border-rose-500 rounded-none"></span>
                LOSS ZONE
              </span>
            </div>
          </div>

          <div className={`w-full overflow-x-auto select-none border-2 p-5 ${isDark ? "bg-neutral-950 border-neutral-800" : "bg-white border-neutral-900"}`}>
            <div style={{ minWidth: "720px" }}>
              <svg width={plotWidth} height={plotHeight} className="overflow-visible">
                {/* Horizontal zero reference line */}
                <line
                  x1={0}
                  y1={getPlotY(0)}
                  x2={plotWidth}
                  y2={getPlotY(0)}
                  stroke={isDark ? "#888" : "#222"}
                  strokeWidth={1}
                />
                
                {/* Vertical underlying price reference indicator line */}
                <line
                  x1={getPlotX(underlyingPrice)}
                  y1={0}
                  x2={getPlotX(underlyingPrice)}
                  y2={plotHeight}
                  stroke="#3b82f6"
                  strokeWidth={1.5}
                  strokeDasharray="4,4"
                  className="opacity-70"
                />
                <text x={getPlotX(underlyingPrice) + 4} y={15} className="font-mono text-[9px] fill-blue-400 font-black uppercase tracking-wider">
                  Atm Spot: ₹{Math.round(underlyingPrice)}
                </text>

                {/* Shaded Area fill panels */}
                {shadedAreas && (
                  <>
                    <path d={shadedAreas.positivePath} fill="rgba(16, 185, 129, 0.08)" />
                    <path d={shadedAreas.negativePath} fill="rgba(244, 63, 94, 0.07)" />
                  </>
                )}

                {/* Payoff profile line */}
                {linePoints && (
                  <polyline
                    fill="none"
                    stroke={isDark ? "#fff" : "#000"}
                    strokeWidth={2.5}
                    points={linePoints}
                  />
                )}

                {/* Coordinates Axis labels */}
                {payoffData.filter((_, idx) => idx % 20 === 0).map((d, i) => {
                  const x = getPlotX(d.spot);
                  return (
                    <g key={`ax-lbl-${i}`}>
                      <line x1={x} y1={getPlotY(0) - 3} x2={x} y2={getPlotY(0) + 3} stroke={isDark ? "#555" : "#666"} />
                      <text x={x} y={getPlotY(0) + 14} className="font-mono text-[8px] fill-gray-400" textAnchor="middle">
                        ₹{d.spot}
                      </text>
                    </g>
                  );
                })}

                {/* Y Axis profit metrics markers */}
                {[maxPnl * 0.5, 0, minPnl * 0.5].map((val, i) => {
                  const y = getPlotY(val);
                  return (
                    <g key={`ychart-lbl-${i}`}>
                      <text x={plotWidth - 5} y={y - 2} className="font-mono text-[8px] fill-gray-400" textAnchor="end">
                        {val > 0 ? "+" : ""}{Math.round(val)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
          
          {/* Greeks aggregation grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
            <div className={`p-4 border-2 font-mono ${isDark ? "bg-[#111] border-neutral-800" : "bg-neutral-50 border-neutral-300"}`}>
              <div className="text-[10px] font-black uppercase tracking-wider text-neutral-500 flex items-center gap-1.5 mb-1">
                DELTA (Δ)
                <HelpCircle title="Option Delta: sensitivity to price changes" className="w-3.5 h-3.5 opacity-65" />
              </div>
              <div className="text-sm font-black">{aggregates.delta}</div>
            </div>
            <div className={`p-4 border-2 font-mono ${isDark ? "bg-[#111] border-neutral-800" : "bg-neutral-50 border-neutral-300"}`}>
              <div className="text-[10px] font-black uppercase tracking-wider text-neutral-500 flex items-center gap-1.5 mb-1">
                GAMMA (Γ)
                <HelpCircle title="Option Gamma: acceleration of Delta" className="w-3.5 h-3.5 opacity-65" />
              </div>
              <div className="text-sm font-black text-neutral-500">{aggregates.gamma}</div>
            </div>
            <div className={`p-4 border-2 font-mono ${isDark ? "bg-[#111] border-neutral-800" : "bg-neutral-50 border-neutral-300"}`}>
              <div className="text-[10px] font-black uppercase tracking-wider text-neutral-500 flex items-center gap-1.5 mb-1">
                VEGA (V)
                <HelpCircle title="Option Vega: sensitivity to volatility shifts" className="w-3.5 h-3.5 opacity-65" />
              </div>
              <div className="text-sm font-black text-indigo-400">{aggregates.vega}</div>
            </div>
            <div className={`p-4 border-2 font-mono ${isDark ? "bg-[#111] border-neutral-800" : "bg-neutral-50 border-neutral-300"}`}>
              <div className="text-[10px] font-black uppercase tracking-wider text-neutral-500 flex items-center gap-1.5 mb-1">
                THETA (Θ/D)
                <HelpCircle title="Option Theta: daily price decay rate over time" className="w-3.5 h-3.5 opacity-65" />
              </div>
              <div className={`text-sm font-black ${aggregates.theta < 0 ? "text-rose-500" : "text-emerald-500"}`}>
                {aggregates.theta}
              </div>
            </div>
          </div>
        </div>

        {/* Options Legs Console Column */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h3 className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-neutral-500">Active Strategy Legs ({legs.length})</h3>
            
            <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto pr-1">
              {legs.length === 0 ? (
                <div className="p-4 border-2 border-dashed border-neutral-800 text-center text-xs opacity-50 font-mono font-black uppercase tracking-wide">
                  No legs configured. Click presets above or add a legal leg below.
                </div>
              ) : (
                legs.map((leg) => {
                  const isLong = leg.action === "BUY";
                  const isCall = leg.type === "CALL";
                  
                  return (
                    <div
                      key={leg.id}
                      className={`flex items-center justify-between p-3 border-2 text-xs font-mono transition ${
                        isDark 
                          ? "bg-[#131313] border-neutral-800 hover:border-neutral-700" 
                          : "bg-neutral-50 border-neutral-900 hover:bg-neutral-100"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 text-[9px] font-black uppercase ${
                          isLong 
                            ? "bg-emerald-500 text-white" 
                            : "bg-rose-500 text-white"
                        }`}>
                          {leg.action}
                        </span>
                        <div>
                          <div className="font-black flex items-center gap-1 text-[11px] uppercase">
                            {leg.type} <span className="opacity-70">₹{leg.strikePrice}</span>
                          </div>
                          <div className="text-[9px] font-bold text-neutral-500">
                            Qty: {leg.qty} | Premium: ₹{leg.premium}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveLeg(leg.id)}
                        className="p-1 hover:bg-rose-500/25 hover:text-rose-400 rounded-none transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Leg creation console section */}
          <div className={`p-5 border-2 ${isDark ? "bg-[#111]/30 border-neutral-800" : "bg-neutral-50 border-neutral-300"}`}>
            <span className="font-mono text-[9px] block mb-3 font-black uppercase tracking-[0.2em] text-neutral-400">Add Contract Leg</span>
            
            <div className="flex flex-col gap-3 font-mono text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-black uppercase tracking-wider text-neutral-500 block mb-1">TYPE</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as "CALL" | "PUT")}
                    className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 font-bold focus:outline-none"
                  >
                    <option value="CALL">CALL (CE)</option>
                    <option value="PUT">PUT (PE)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-black uppercase tracking-wider text-neutral-500 block mb-1">ACTION</label>
                  <select
                    value={newAction}
                    onChange={(e) => setNewAction(e.target.value as "BUY" | "SELL")}
                    className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 font-bold focus:outline-none"
                  >
                    <option value="BUY">BUY - LONG</option>
                    <option value="SELL">SELL - SHORT</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-black uppercase tracking-wider text-neutral-500 block mb-1">STRIKE</label>
                  <input
                    type="number"
                    value={newStrike}
                    step={100}
                    onChange={(e) => setNewStrike(Number(e.target.value))}
                    className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 font-bold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black uppercase tracking-wider text-neutral-500 block mb-1">CONTRACT QTY</label>
                  <input
                    type="number"
                    value={newQty}
                    step={50}
                    onChange={(e) => setNewQty(Number(e.target.value))}
                    className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 items-end">
                <div>
                  <label className="text-[9px] font-black uppercase tracking-wider text-neutral-500 block mb-1">IMPLIED IV %</label>
                  <input
                    type="number"
                    value={newIV}
                    onChange={(e) => setNewIV(Number(e.target.value))}
                    className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 font-bold focus:outline-none"
                  />
                </div>
                
                {/* Premium display */}
                <div className={`p-2 border border-dashed text-center ${isDark ? "border-neutral-850 bg-black/40" : "border-neutral-300 bg-neutral-100"}`}>
                  <span className="text-[9px] font-black uppercase tracking-wider text-neutral-500 block">EST PREMIUM</span>
                  <span className="font-bold text-neutral-300">₹{resolvedPremium}</span>
                </div>
              </div>

              <button
                onClick={handleAddLeg}
                className={`w-full py-3.5 font-black uppercase text-[10px] tracking-widest border transition cursor-pointer ${
                  isDark ? "bg-white text-black border-white hover:bg-neutral-200" : "bg-black text-white border-black hover:opacity-95"
                }`}
              >
                Add Selected Leg
              </button>
            </div>
          </div>

          <div className="border-2 p-4 font-mono text-xs flex flex-col gap-2 bg-neutral-900/10 border-neutral-800">
            <div className="flex justify-between items-center text-[10px] font-black">
              <span className="text-neutral-500 uppercase tracking-widest">NET PREMIUM FLOW:</span>
              <span className={aggregates.netPremium > 0 ? "text-rose-500" : "text-emerald-500"}>
                {aggregates.netPremium > 0 ? "DEBIT" : "CREDIT"} (₹{Math.abs(aggregates.netPremium).toLocaleString()})
              </span>
            </div>
            <div className="flex justify-between items-center border-t border-neutral-800 pt-2 text-[10px] font-black">
              <span className="text-neutral-500 uppercase tracking-widest">MAX RISK OUTLAY:</span>
              <span className="text-rose-500">{metrics.maxLoss}</span>
            </div>
            <div className="flex justify-between items-center text-[10px] font-black">
              <span className="text-neutral-500 uppercase tracking-widest">MAX PROFIT VALUE:</span>
              <span className="text-emerald-500">{metrics.maxProfit}</span>
            </div>
            <div className="flex justify-between items-center text-[10px] font-black">
              <span className="text-neutral-500 uppercase tracking-widest">B/E BREAKEVENS:</span>
              <span className="text-current">{metrics.breakEvens}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
