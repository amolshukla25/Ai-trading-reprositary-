/**
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from "react";
import { MarketCandle } from "../types";
import { 
  Bell, AlertTriangle, ShieldCheck, Activity, Zap, Plus, Trash2, 
  Cpu, Sparkles, TrendingUp, HelpCircle, RefreshCw, Volume2, VolumeX, Eye
} from "lucide-react";

interface RealTimeAnalyticsEngineProps {
  candles: MarketCandle[];
  selectedAsset: string;
  isDark: boolean;
  onApplyVolatilityShock: (type: "SPIKE" | "CRASH" | "TURBULENCE") => void;
}

interface AlertRule {
  id: string;
  asset: string;
  type: "PRICE_ABOVE" | "PRICE_BELOW" | "RSI_OVERBOUGHT" | "RSI_OVERSOLD" | "VOLUME_SPIKE" | "VOLATILITY_SHOCK";
  value: number;
  label: string;
  isActive: boolean;
}

interface NotificationMsg {
  id: string;
  timestamp: string;
  asset: string;
  type: "CRITERIA" | "AI_OPPORTUNITY" | "AI_RISK";
  title: string;
  message: string;
  priceTriggered?: number;
}

export default function RealTimeAnalyticsEngine({ 
  candles, 
  selectedAsset, 
  isDark, 
  onApplyVolatilityShock 
}: RealTimeAnalyticsEngineProps) {
  // Volume state & config
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [engineActive, setEngineActive] = useState(true);
  const [alertFilter, setAlertFilter] = useState<"ALL" | "CRITERIA" | "AI">("ALL");

  // Alert Rules State
  const [rules, setRules] = useState<AlertRule[]>([]);
  const [newRuleType, setNewRuleType] = useState<AlertRule["type"]>("PRICE_ABOVE");
  const [newRuleValue, setNewRuleValue] = useState<string>("");

  // Logged Alerts list & flash states
  const [notifications, setNotifications] = useState<NotificationMsg[]>([]);
  const [flashScreen, setFlashScreen] = useState(false);
  const processedRuleMatches = useRef<Set<string>>(new Set());

  // Deep AI insight model details
  const [aiReportLoading, setAiReportLoading] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [aiReportError, setAiReportError] = useState<string | null>(null);

  // Default alert rules initialization based on asset
  useEffect(() => {
    if (candles.length === 0) return;
    const currentPrice = candles[candles.length - 1].close;
    
    // Seed standard rules for the selected ticker
    const initialRules: AlertRule[] = [
      {
        id: `init-above-${selectedAsset}`,
        asset: selectedAsset,
        type: "PRICE_ABOVE",
        value: Math.round(currentPrice * 1.015 * 100) / 100,
        label: `Price rises above +1.5% Resistance`,
        isActive: true
      },
      {
        id: `init-below-${selectedAsset}`,
        asset: selectedAsset,
        type: "PRICE_BELOW",
        value: Math.round(currentPrice * 0.985 * 100) / 100,
        label: `Price breaks below -1.5% Support`,
        isActive: true
      },
      {
        id: `init-rsi-overbought-${selectedAsset}`,
        asset: selectedAsset,
        type: "RSI_OVERBOUGHT",
        value: 70,
        label: `RSI momentum overbought (> 70)`,
        isActive: true
      },
      {
        id: `init-rsi-oversold-${selectedAsset}`,
        asset: selectedAsset,
        type: "RSI_OVERSOLD",
        value: 30,
        label: `RSI momentum oversold (< 30)`,
        isActive: true
      },
      {
        id: `init-vol-spike-${selectedAsset}`,
        asset: selectedAsset,
        type: "VOLUME_SPIKE",
        value: 200,
        label: `Volume spike above 200% average`,
        isActive: true
      },
      {
        id: `init-volatility-${selectedAsset}`,
        asset: selectedAsset,
        type: "VOLATILITY_SHOCK",
        value: 1.8,
        label: `Wick Volatility ATR Index > 1.8%`,
        isActive: true
      }
    ];

    setRules(initialRules);
    // Clear processing registers so rules can trip dynamically for the new ticker
    processedRuleMatches.current = new Set();
  }, [selectedAsset]);

  // Audio utility to play a synthetic chime safely inside sandbox environment
  const playPing = (type: "criteria" | "ai") => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === "criteria") {
        // High-low energetic alerting alarm pulse
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, ctx.currentTime);
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else {
        // Futuristic chord shimmer (Major 7th synth swell)
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.06); // G5
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      }
    } catch (err) {
      console.warn("Synth blocked by browser gesture permissions", err);
    }
  };

  // 1. Dynamic indicators and volatility indexes calculation
  const stats = useMemo(() => {
    if (candles.length < 15) {
      return {
        avgVolume: 100,
        avgRangePct: 0.5,
        currentVolatilityIndex: 0.4,
        volatilityClass: "LOW",
        lastRsi: 50,
        lastClosesStdv: 0.1
      };
    }

    const recent = candles.slice(-14);
    const lastPrice = recent[recent.length - 1].close;

    // Volume Average
    const sumVol = recent.reduce((sum, c) => sum + c.volume, 0);
    const avgVolume = sumVol / recent.length;

    // True Range / ATR Approximation (%)
    const ranges = recent.map((c) => {
      const highLow = c.high - c.low;
      return (highLow / c.close) * 100;
    });
    const avgRangePct = ranges.reduce((acc, r) => acc + r, 0) / ranges.length;

    // Current specific volatility index is defined by the latest candlestick stretch vs the historical mean
    const latestCandle = recent[recent.length - 1];
    const latestRangePct = ((latestCandle.high - latestCandle.low) / latestCandle.close) * 100;
    const currentVolatilityIndex = Math.round(latestRangePct * 100) / 100;

    let volatilityClass = "NORMAL";
    if (currentVolatilityIndex > 2.8) {
      volatilityClass = "CRITICAL DISTURBANCE";
    } else if (currentVolatilityIndex > 1.6) {
      volatilityClass = "ELEVATED";
    } else if (currentVolatilityIndex < 0.6) {
      volatilityClass = "LOW CONTEXT";
    }

    const lastRsi = Math.round(candles[candles.length - 1].rsi || 50);

    return {
      avgVolume: Math.round(avgVolume),
      avgRangePct: Math.round(avgRangePct * 100) / 100,
      currentVolatilityIndex,
      volatilityClass,
      lastRsi,
    };
  }, [candles]);

  // 2. Real-time candlestick pattern scanner 
  const livePatterns = useMemo(() => {
    if (candles.length < 3) return [];
    const list: string[] = [];
    const recent = candles.slice(-2);
    const curr = recent[1];
    const prev = recent[0];

    const currBody = Math.abs(curr.close - curr.open);
    const currRange = curr.high - curr.low || 1;
    const isCurrBullish = curr.close > curr.open;

    // Pattern A: Hammer (Lower shadow is at least 2x body, upper shadow is small)
    const lowerShadow = isCurrBullish ? curr.open - curr.low : curr.close - curr.low;
    const upperShadow = isCurrBullish ? curr.high - curr.close : curr.high - curr.open;
    if (lowerShadow > currBody * 2 && upperShadow < currBody * 0.8) {
      list.push("Bullish Hammer (Reversal Support)");
    }

    // Pattern B: Shooting Star (Upper shadow is 2x body, lower shadow is small)
    if (upperShadow > currBody * 2 && lowerShadow < currBody * 0.8) {
      list.push("Shooting Star (Ceiling Exhaustion)");
    }

    // Pattern C: Engulfing Blocks
    const prevBody = Math.abs(prev.close - prev.open);
    if (!isCurrBullish && prev.close > prev.open && curr.close < prev.open && curr.open > prev.close) {
      list.push("Bearish Engulfing (Distribution Spike)");
    } else if (isCurrBullish && prev.close < prev.open && curr.close > prev.open && curr.open < prev.close) {
      list.push("Bullish Engulfing (Demand Runover)");
    }

    // Pattern D: Volume Climax
    if (curr.volume > stats.avgVolume * 2.2) {
      list.push("Volume Spreading Climax (VSA Trigger)");
    }

    // Pattern E: MACD Breakthrough divergence
    if (curr.macdHist && prev.macdHist && curr.macdHist > 0 && prev.macdHist <= 0) {
      list.push("MACD Hist Zero-Line Bullish Breakout");
    } else if (curr.macdHist && prev.macdHist && curr.macdHist < 0 && prev.macdHist >= 0) {
      list.push("MACD Hist Zero-Line Bearish Liquidation");
    }

    return list;
  }, [candles, stats.avgVolume]);

  // 3. Tick screener background process loops 
  useEffect(() => {
    if (!engineActive || candles.length === 0) return;

    const latest = candles[candles.length - 1];
    const latestPrev = candles[candles.length - 2] || latest;
    const price = latest.close;
    const curRsi = latest.rsi || 50;
    const curVol = latest.volume;
    const curAtr = stats.currentVolatilityIndex;
    const timestampStr = new Date(latest.timestamp).toLocaleTimeString();

    const matchedAlerts: NotificationMsg[] = [];

    rules.forEach((rule) => {
      if (!rule.isActive || rule.asset !== selectedAsset) return;

      // Compound unique trip register key to prevent alert spamming under the same candle timestamp
      const processingKey = `${rule.id}-${latest.timestamp}`;
      if (processedRuleMatches.current.has(processingKey)) return;

      let bTriggered = false;
      let title = "";
      let message = "";

      switch (rule.type) {
        case "PRICE_ABOVE":
          if (price >= rule.value && latestPrev.close < rule.value) {
            bTriggered = true;
            title = "Price Breakout Resistance Met";
            message = `Spot price for ${selectedAsset} surged above your target of ₹${rule.value.toLocaleString()}, currently pricing at ₹${price.toLocaleString()}.`;
          }
          break;
        case "PRICE_BELOW":
          if (price <= rule.value && latestPrev.close > rule.value) {
            bTriggered = true;
            title = "Price Breakout Support Breach";
            message = `Spot price for ${selectedAsset} slipped below your safety threshold of ₹${rule.value.toLocaleString()}, currently pricing at ₹${price.toLocaleString()}.`;
          }
          break;
        case "RSI_OVERBOUGHT":
          const prevRsiOver = latestPrev.rsi !== undefined ? latestPrev.rsi : 50;
          if (curRsi >= rule.value && prevRsiOver < rule.value) {
            bTriggered = true;
            title = "RSI Extreme Momentum Exhaustion";
            message = `RSI indicator crossed above your critical overbought limit of ${rule.value} (currently at ${curRsi.toFixed(1)}). Seek defensive targets.`;
          }
          break;
        case "RSI_OVERSOLD":
          const prevRsiUnder = latestPrev.rsi !== undefined ? latestPrev.rsi : 50;
          if (curRsi <= rule.value && prevRsiUnder > rule.value) {
            bTriggered = true;
            title = "RSI Oversold Bottom Grab Area";
            message = `RSI indicator crossed below your critical oversold limit of ${rule.value} (currently at ${curRsi.toFixed(1)}). Potential support buy block forming.`;
          }
          break;
        case "VOLUME_SPIKE":
          const volumeIncreasePct = (curVol / (stats.avgVolume || 1)) * 100;
          if (volumeIncreasePct >= rule.value) {
            bTriggered = true;
            title = "Liquidity Volume Influx Alert";
            message = `Enormous institutional trading activity detected on ${selectedAsset}. Volume registered at ${curVol} units (${Math.round(volumeIncreasePct)}% of average).`;
          }
          break;
        case "VOLATILITY_SHOCK":
          if (curAtr >= rule.value) {
            bTriggered = true;
            title = "Sudden Volatility Event Triggered";
            message = `Candle spread volatility index ATR expanded to ${curAtr}% exceeding rules ratio (${rule.value}%). Chartist stop-hunting in progress.`;
          }
          break;
      }

      if (bTriggered) {
        processedRuleMatches.current.add(processingKey);
        matchedAlerts.push({
          id: `notif-${Date.now()}-${rule.id}`,
          timestamp: timestampStr,
          asset: selectedAsset,
          type: "CRITERIA",
          title,
          message,
          priceTriggered: price
        });
      }
    });

    // 4. Automated AI Alert Generation triggers 
    // If a high-volatility event/shock triggers or a pattern is recognized on high volume,
    // we also inject an automated "AI Insight / Warning" alert instantly based on the price action state!
    if (curVol > stats.avgVolume * 2.5 || curAtr > 2.5) {
      const aiTripKey = `ai-risk-shock-${latest.timestamp}`;
      if (!processedRuleMatches.current.has(aiTripKey)) {
        processedRuleMatches.current.add(aiTripKey);
        
        const isSpike = latest.close > latest.open;
        matchedAlerts.push({
          id: `ai-msg-${Date.now()}`,
          timestamp: timestampStr,
          asset: selectedAsset,
          type: isSpike ? "AI_OPPORTUNITY" : "AI_RISK",
          title: isSpike 
            ? "⚡ [AI INSIGHT] Volatility Expansion Opportunity" 
            : "⚠️ [AI CRITICAL RISK] High Volatility Liquidation Event",
          message: isSpike
            ? `Our real-time price action engine identified massive bullish liquidity absorption of wicks on ${selectedAsset} during a high-volatility expansion. Spot surged with major institutional volume support.`
            : `Capital preservation warnings triggered. Bearish VSA whiplash is purging leveraged positions. Volatility index spiked to ${curVol}% above consensus bounds.`,
          priceTriggered: price
        });
      }
    }

    if (matchedAlerts.length > 0) {
      setNotifications((prev) => [...matchedAlerts, ...prev].slice(0, 40));
      setFlashScreen(true);
      const isAiAlert = matchedAlerts.some((a) => a.type !== "CRITERIA");
      playPing(isAiAlert ? "ai" : "criteria");

      const timer = setTimeout(() => {
        setFlashScreen(false);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [candles, rules, selectedAsset, stats.currentVolatilityIndex, stats.avgVolume, engineActive]);

  // Command to deploy a custom alert rule
  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedVal = parseFloat(newRuleValue);
    if (isNaN(parsedVal) || parsedVal <= 0) return;

    let displayLabel = "";
    switch (newRuleType) {
      case "PRICE_ABOVE":
        displayLabel = `Price above ₹${parsedVal.toLocaleString()}`;
        break;
      case "PRICE_BELOW":
        displayLabel = `Price below ₹${parsedVal.toLocaleString()}`;
        break;
      case "RSI_OVERBOUGHT":
        displayLabel = `RSI overbought (>= ${parsedVal})`;
        break;
      case "RSI_OVERSOLD":
        displayLabel = `RSI oversold (<= ${parsedVal})`;
        break;
      case "VOLUME_SPIKE":
        displayLabel = `Volume surge >= ${parsedVal}%`;
        break;
      case "VOLATILITY_SHOCK":
        displayLabel = `ATR spread volatility >= ${parsedVal}%`;
        break;
    }

    const newRule: AlertRule = {
      id: `custom-rule-${Date.now()}`,
      asset: selectedAsset,
      type: newRuleType,
      value: parsedVal,
      label: displayLabel,
      isActive: true
    };

    setRules((prev) => [newRule, ...prev]);
    setNewRuleValue("");
  };

  const handleToggleRule = (id: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isActive: !r.isActive } : r))
    );
  };

  const handleDeleteRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  };

  const handleClearNotifications = () => {
    setNotifications([]);
  };

  // 5. Deep AI Interactive advisory generator grounded in real Gemini outputs
  const fetchDeepAiAdvisory = async () => {
    setAiReportLoading(true);
    setAiReportError(null);
    setAiReport(null);

    try {
      const payloadCandles = candles.slice(-14);
      const response = await fetch("/api/gemini/analyze-pattern", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ticker: selectedAsset,
          candles: payloadCandles
        })
      });

      if (!response.ok) {
        throw new Error("Screener failed to reach Gemini cognitive weights.");
      }

      const rawResult = await response.json();
      
      // Structure into a beautiful printable markdown block
      const formattedReport = `
### 🧠 COGNITIVE ADVISORY BLOCK: ${selectedAsset}
**Timeframe Analyzed:** ${rawResult.timeframeAnalyzed || "5m Intraday Ticks"} | **Pattern Confidence:** ${rawResult.confidence}%
**Detected Chartist Signature:** ${rawResult.patternName} (${rawResult.trendResolution})

#### 📊 Volume Spread (VSA) & Wick Psychology Interpretation:
${rawResult.marketPsychology}

#### ⚡ Tactical Position Setup Execution & Targets:
* **Optimal Action Plan:** ${rawResult.actionableStep}
* **Rigorous Stop-Loss Region:** ₹${rawResult.stopLoss ? rawResult.stopLoss.toLocaleString() : "N/A"}
* **Premium Target Take-Profit:** ₹${rawResult.targetPrice ? rawResult.targetPrice.toLocaleString() : "N/A"}

*Disclaimer: Algorithmic prediction metrics generated from Gemini 3.5-flash weights based on current simulated candlestick bounds. Practice disciplined risk management.*
      `;
      setAiReport(formattedReport);
    } catch (err: any) {
      console.error(err);
      setAiReportError(err.message || "Failed to generate AI cognitive advisory.");
    } finally {
      setAiReportLoading(false);
    }
  };

  const filteredNotifications = useMemo(() => {
    if (alertFilter === "ALL") return notifications;
    if (alertFilter === "CRITERIA") return notifications.filter((n) => n.type === "CRITERIA");
    return notifications.filter((n) => n.type !== "CRITERIA");
  }, [notifications, alertFilter]);

  return (
    <div 
      className={`p-6 border-2 transition-all duration-300 relative ${
        flashScreen 
          ? "border-amber-500 ring-2 ring-amber-500/20" 
          : isDark 
            ? "bg-neutral-950 border-neutral-800 text-neutral-200" 
            : "bg-white border-neutral-900 text-neutral-950"
      }`} 
      id="realtime-analytics-engine-dashboard"
    >
      {/* Visual background blink alert element */}
      {flashScreen && (
        <div className="absolute inset-0 bg-amber-500/5 pointer-events-none animate-pulse z-10"></div>
      )}

      {/* Title block */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-4 border-b pb-4 border-neutral-800 dark:border-neutral-200">
        <div>
          <span className="font-mono text-[9px] font-black uppercase tracking-[0.25em] text-neutral-500">REAL-TIME COGNITIVE INTELLIGENCE</span>
          <h2 className="text-xl font-mono tracking-tight font-black uppercase flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-500 animate-pulse" />
            Tick Screener & Automated Alert Engine
          </h2>
        </div>

        {/* Action controllers */}
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`px-3 py-1.5 border flex items-center gap-1.5 font-bold cursor-pointer transition ${
              soundEnabled
                ? "text-emerald-500 border-emerald-500 bg-emerald-500/10"
                : "text-neutral-500 border-neutral-700 bg-transparent opacity-65"
            }`}
            title={soundEnabled ? "Mute Alarms" : "Unmute Alarms"}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {soundEnabled ? "SOUNDS: EFFECTIVE" : "SOUNDS: MUTED"}
          </button>

          {/* Engine Active Toggle */}
          <button
            onClick={() => setEngineActive(!engineActive)}
            className={`px-3 py-1.5 border font-black uppercase tracking-wider cursor-pointer transition ${
              engineActive
                ? isDark ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" : "bg-emerald-100 border-emerald-600 text-emerald-900"
                : "bg-red-500/10 border-red-500 text-red-500"
            }`}
          >
            ● {engineActive ? "CODER MONITORING ACTIVE" : "MONITOR CONSOLE PAUSED"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 units): Volatility Monitor, Injection Panel, Pattern Scanner */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Section 1: Real-Time Volatility Statistics & Gauges */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
            {/* Box A: Volatility Index */}
            <div className={`p-4 border-2 ${isDark ? "bg-[#0b0b0b] border-neutral-850" : "bg-neutral-50 border-neutral-300"}`}>
              <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500 block mb-1">ATR VOLATILITY LIMIT</span>
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-black ${stats.currentVolatilityIndex > 1.8 ? "text-amber-500 animate-pulse" : "text-neutral-200 dark:text-neutral-100"}`}>
                  {stats.currentVolatilityIndex}%
                </span>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 border uppercase ${
                  stats.currentVolatilityIndex > 2.2 
                    ? "text-rose-500 border-rose-500 bg-rose-500/5 animate-pulse" 
                    : stats.currentVolatilityIndex > 1.4
                    ? "text-amber-500 border-amber-500 bg-amber-500/5"
                    : "text-emerald-500 border-emerald-500 bg-emerald-500/5"
                }`}>
                  {stats.volatilityClass}
                </span>
              </div>
              <p className="text-[10px] text-neutral-500 mt-2">Historical range average: {stats.avgRangePct}%</p>
            </div>

            {/* Box B: Momentum Monitor */}
            <div className={`p-4 border-2 ${isDark ? "bg-[#0b0b0b] border-neutral-850" : "bg-neutral-50 border-neutral-300"}`}>
              <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500 block mb-1">REAL-TIME MOMENTUM (RSI)</span>
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-black ${stats.lastRsi > 70 ? "text-rose-500" : stats.lastRsi < 30 ? "text-emerald-500" : "text-sky-400"}`}>
                  {stats.lastRsi}
                </span>
                <span className="text-[10px] uppercase font-bold text-neutral-400">
                  {stats.lastRsi > 70 ? "OVERBOUGHT EXHAUSTION" : stats.lastRsi < 30 ? "OVERSOLD DEPTHS" : "CONSENSUS EQUILIBRIUM"}
                </span>
              </div>
              <p className="text-[10px] text-neutral-500 mt-2">Relative Strength 14-period index</p>
            </div>

            {/* Box C: Volume Distribution */}
            <div className={`p-4 border-2 ${isDark ? "bg-[#0b0b0b] border-neutral-850" : "bg-neutral-50 border-neutral-300"}`}>
              <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500 block mb-1">VOLUME DISTRIBUTION RATIO</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-neutral-300">
                  {candles[candles.length - 1]?.volume || 0}
                </span>
                <span className="text-[10px] uppercase font-bold text-neutral-400">
                  {stats.avgVolume > 0 
                    ? `${Math.round(((candles[candles.length - 1]?.volume || 0) / stats.avgVolume) * 100)}% of Mean` 
                    : "100% of Mean"}
                </span>
              </div>
              <p className="text-[10px] text-neutral-500 mt-2">Active mean size: {stats.avgVolume} Contracts</p>
            </div>
          </div>

          {/* Section 2: Real-Time Candlestick Price-Action Pattern Scanner */}
          <div className={`p-5 border-2 ${isDark ? "bg-neutral-950 border-neutral-800" : "bg-neutral-50 border-neutral-300"}`}>
            <span className="font-mono text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500 block mb-3">Live Wick Chartist Pattern Scanner</span>
            
            {livePatterns.length === 0 ? (
              <div className="p-4 border border-dashed border-neutral-700 text-center text-xs font-mono opacity-50 uppercase tracking-wider">
                Scanning candlestick coordinate feed... Waiting for price structure to form.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2 font-mono">
                {livePatterns.map((pt, i) => (
                  <span 
                    key={i}
                    className="flex items-center gap-1.5 px-3 py-1 bg-amber-500 text-black text-[11px] font-black uppercase tracking-wide animate-pulse"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    {pt}
                  </span>
                ))}
              </div>
            )}
            <p className="text-[9.5px] font-mono text-neutral-500 mt-3 uppercase tracking-wider">
              Indicators compute autonomously, firing alerts instantly if user criteria boundaries are crossed.
            </p>
          </div>

          {/* Section 3: High-Volatility Event Injection Console */}
          <div className={`p-5 border-2 ${isDark ? "bg-[#0c0c0c]/70 border-neutral-850" : "bg-neutral-100 border-neutral-300"}`}>
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-amber-500" />
              <span className="font-mono text-[9px] font-black uppercase tracking-[0.25em] text-neutral-500">VOLATILITY SHOCK INTRUSION PANEL (DEBUG ALERTS)</span>
            </div>
            <p className="text-[11px] font-mono text-neutral-400 mb-4 leading-relaxed">
              Manually inject massive liquidity shocks into the real-time feedback loop. Test rule thresholds, synthetic chime alarms, and AI opportunity/risk generation immediately.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono font-black text-[10px] uppercase tracking-wider">
              <button
                onClick={() => onApplyVolatilityShock("SPIKE")}
                className="py-3 px-4 bg-emerald-500 text-white border border-emerald-600 cursor-pointer hover:bg-emerald-600 transition text-center"
              >
                🚀 Inject Bullish Demand Shock (+4.5%)
              </button>
              <button
                onClick={() => onApplyVolatilityShock("CRASH")}
                className="py-3 px-4 bg-rose-500 text-white border border-rose-600 cursor-pointer hover:bg-rose-600 transition text-center"
              >
                📉 Inject Flash Capitulation (-5.2%)
              </button>
              <button
                onClick={() => onApplyVolatilityShock("TURBULENCE")}
                className="py-3 px-4 bg-amber-500 text-black border border-amber-600 cursor-pointer hover:bg-amber-600 transition text-center"
              >
                ⚡ Activate Range Turbulence State
              </button>
            </div>
          </div>

          {/* Section 4: Interactive Gemini AI Advisory Terminal */}
          <div className={`p-5 border-2 ${isDark ? "bg-[#090909] border-neutral-850 text-neutral-300" : "bg-white border-neutral-900 text-neutral-900"}`}>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Cpu className="w-4.5 h-4.5 text-amber-500" />
                <span className="font-mono text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Gemini VSA Chartist advisory</span>
              </div>
              <button
                onClick={fetchDeepAiAdvisory}
                disabled={aiReportLoading || candles.length === 0}
                className={`py-2 px-4 font-mono font-black uppercase text-[10px] tracking-wide border cursor-pointer flex items-center gap-1.5 transition ${
                  isDark ? "bg-white text-black hover:bg-neutral-200" : "bg-black text-white hover:opacity-90"
                }`}
              >
                {aiReportLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                {aiReportLoading ? "Fetching cognitive advisory..." : "Generate AI Grounded Report"}
              </button>
            </div>

            {aiReportLoading ? (
              <div className="py-12 text-center font-mono text-xs text-amber-500 uppercase tracking-widest flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-neutral-700/20 border-t-amber-500 animate-spin"></div>
                Resolving pattern coordinate vectors with Gemini... Please wait
              </div>
            ) : aiReportError ? (
              <div className="p-3 border border-rose-500 text-rose-500 font-mono text-xs uppercase bg-rose-500/5">
                ⚠ Failed resolving cognitive insights: {aiReportError}
              </div>
            ) : aiReport ? (
              <div className="font-mono text-xs whitespace-pre-line leading-relaxed border p-4 bg-black/30 border-neutral-800 dark:border-neutral-700 rounded-none max-h-[300px] overflow-y-auto">
                {aiReport}
              </div>
            ) : (
              <div className="p-6 border border-dashed border-neutral-800 text-center text-xs font-mono opacity-50 uppercase tracking-widest">
                No active advisory report cached. Click the button above for deep Gemini volume-spread advice.
              </div>
            )}
          </div>
        </div>

        {/* Right Column (4 units): Alert Rule Creator and Logged Notifications Feed */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Section A: Deploy New Custom Alert Form */}
          <div className={`p-5 border-2 ${isDark ? "bg-neutral-950 border-neutral-800" : "bg-neutral-50 border-neutral-300"}`}>
            <span className="font-mono text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500 block mb-4">Deploy Alert Criterion</span>
            
            <form onSubmit={handleCreateRule} className="flex flex-col gap-3 font-mono text-xs">
              <div>
                <label className="text-[9px] font-black uppercase tracking-wider text-neutral-500 block mb-1">TRIGGER CRITERIA</label>
                <select
                  value={newRuleType}
                  onChange={(e) => setNewRuleType(e.target.value as AlertRule["type"])}
                  className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 font-bold focus:outline-none tracking-wide"
                >
                  <option value="PRICE_ABOVE">PRICE SURGES ABOVE (₹)</option>
                  <option value="PRICE_BELOW">PRICE BREAKS BELOW (₹)</option>
                  <option value="RSI_OVERBOUGHT">RSI MOMENTUM OVERBOUGHT (&gt;=)</option>
                  <option value="RSI_OVERSOLD">RSI MOMENTUM OVERSOLD (&lt;=)</option>
                  <option value="VOLUME_SPIKE">VOLUME SPIKE INFLUX (&gt;= %)</option>
                  <option value="VOLATILITY_SHOCK">VOLATILITY ATR RATIO (&gt;= %)</option>
                </select>
              </div>

              <div>
                <label className="text-[9px] font-black uppercase tracking-wider text-neutral-500 block mb-1">TARGET VALUE THRESHOLD</label>
                <input
                  type="number"
                  step="any"
                  required
                  placeholder={
                    newRuleType === "RSI_OVERBOUGHT" || newRuleType === "RSI_OVERSOLD" 
                      ? "Limit value e.g. 70" 
                      : newRuleType === "VOLUME_SPIKE" 
                        ? "Volume pct e.g. 150" 
                        : "Threshold number... e.g. 3850"
                  }
                  value={newRuleValue}
                  onChange={(e) => setNewRuleValue(e.target.value)}
                  className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 font-bold focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className={`py-3 mt-1.5 font-black uppercase text-[10px] tracking-widest border transition cursor-pointer text-center ${
                  isDark ? "bg-white text-black border-white hover:bg-neutral-200" : "bg-black text-white border-black hover:opacity-95"
                }`}
              >
                Deploy Alert Rule
              </button>
            </form>
          </div>

          {/* Section B: Active Alerting Rules desk */}
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-neutral-500">DEPLOYED RULES FOR {selectedAsset} ({rules.length})</span>
            <div className="flex flex-col gap-2 max-h-[200px] overflow-y-auto pr-1">
              {rules.length === 0 ? (
                <div className="p-4 border-2 border-dashed border-neutral-800 text-center text-xs opacity-50 font-mono font-black uppercase tracking-wide">
                  No alerts deployed. Please configure rules above.
                </div>
              ) : (
                rules.map((rule) => (
                  <div
                    key={rule.id}
                    className={`flex items-center justify-between p-3 border-2 text-xs font-mono transition ${
                      isDark 
                        ? "bg-[#111] border-neutral-850 hover:border-neutral-700" 
                        : "bg-neutral-50 border-neutral-300 hover:bg-neutral-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={rule.isActive}
                        onChange={() => handleToggleRule(rule.id)}
                        className="w-3.5 h-3.5 rounded-none accent-amber-500 cursor-pointer"
                        title="Toggle Active Status"
                      />
                      <div className="flex flex-col">
                        <span className={`font-black uppercase tracking-wide text-[10.5px] ${rule.isActive ? "" : "line-through opacity-45"}`}>
                          {rule.label}
                        </span>
                        <span className="text-[9px] opacity-45 text-neutral-400">TYPE: {rule.type}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteRule(rule.id)}
                      className="p-1 hover:text-rose-500 rounded-none transition cursor-pointer"
                      title="Decommission Rule"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Section C: Real-Time Streaming Alert Timeline Log */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between border-b pb-1 dark:border-neutral-800 border-neutral-200">
              <span className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-neutral-500">Live Triggers Timeline ({notifications.length})</span>
              {notifications.length > 0 && (
                <button 
                  onClick={handleClearNotifications}
                  className="font-mono text-[9px] font-black uppercase text-rose-500 tracking-wider hover:opacity-80 transition cursor-pointer"
                >
                  Clear Feed
                </button>
              )}
            </div>

            {/* Filter buttons */}
            <div className="grid grid-cols-3 gap-1 mb-1 font-mono text-[9px] font-black uppercase tracking-wide">
              <button 
                onClick={() => setAlertFilter("ALL")}
                className={`py-1 text-center border cursor-pointer ${alertFilter === "ALL" ? (isDark ? "bg-white text-black border-white" : "bg-black text-white border-black") : "opacity-55 hover:opacity-100 border-neutral-800"}`}
              >
                All feeds
              </button>
              <button 
                onClick={() => setAlertFilter("CRITERIA")}
                className={`py-1 text-center border cursor-pointer ${alertFilter === "CRITERIA" ? (isDark ? "bg-white text-black border-white" : "bg-black text-white border-black") : "opacity-55 hover:opacity-100 border-neutral-800"}`}
              >
                Price list
              </button>
              <button 
                onClick={() => setAlertFilter("AI")}
                className={`py-1 text-center border cursor-pointer ${alertFilter === "AI" ? (isDark ? "bg-white text-black border-white" : "bg-black text-white border-black") : "opacity-55 hover:opacity-100 border-neutral-800"}`}
              >
                AI Insights
              </button>
            </div>

            <div className={`overflow-y-auto max-h-[310px] border-2 p-3 flex flex-col gap-2.5 ${isDark ? "border-neutral-800 bg-[#060606]" : "border-neutral-950 bg-white"}`}>
              {filteredNotifications.length === 0 ? (
                <div className="text-center py-12 text-xs text-neutral-500 uppercase tracking-widest font-mono font-black opacity-60">
                  Timeline Clear — No real-time alerts tripped
                </div>
              ) : (
                filteredNotifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className={`p-3 border flex flex-col gap-1.5 font-mono text-xs ${
                      notif.type === "AI_RISK" 
                        ? "bg-rose-500/5 border-rose-500 text-rose-400" 
                        : notif.type === "AI_OPPORTUNITY"
                          ? "bg-emerald-500/5 border-emerald-500 text-emerald-400"
                          : isDark ? "bg-[#0f0f0f] border-[#222]" : "bg-neutral-50 border-[#ccc]"
                    }`}
                  >
                    <div className="flex items-center justify-between border-b pb-1 border-current/20">
                      <span className="font-black uppercase tracking-wider text-[10px] flex items-center gap-1">
                        {notif.type === "CRITERIA" ? <Bell className="w-3 h-3 shrink-0" /> : <Sparkles className="w-3.5 h-3.5 shrink-0" />}
                        {notif.title}
                      </span>
                      <span className="text-[9px] opacity-60 font-medium">{notif.timestamp}</span>
                    </div>
                    
                    <p className="text-[11px] leading-relaxed opacity-90">{notif.message}</p>
                    
                    {notif.priceTriggered !== undefined && (
                      <div className="text-[9.5px] font-bold text-neural-500 flex justify-between items-center bg-black/10 dark:bg-black/30 px-2 py-0.5 mt-0.5">
                        <span className="uppercase text-neutral-500">TICK PRICE MATCH:</span>
                        <span className="text-neutral-200 dark:text-neutral-100">₹{notif.priceTriggered.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
