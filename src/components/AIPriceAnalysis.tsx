/**
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { MarketCandle, PatternInsight } from "../types";
import { Sparkles, Compass, AlertCircle, TrendingUp, HelpCircle, ShieldCheck } from "lucide-react";

interface AIPriceAnalysisProps {
  candles: MarketCandle[];
  selectedAsset: string;
  isDark: boolean;
}

export default function AIPriceAnalysis({ candles, selectedAsset, isDark }: AIPriceAnalysisProps) {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<PatternInsight | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progressMsg, setProgressMsg] = useState("");

  const runAnalyzeTask = async () => {
    setLoading(true);
    setError(null);
    setInsight(null);

    // Dynamic loading transitions for premium look
    const messages = [
      "Securing connection blocks...",
      "Gathering local candlestick timeline...",
      "Normalizing Open-High-Low-Close offsets...",
      "Invoking Gemini 3.5-Flash recognition weights...",
      "Decoding deep chartist volume psychology..."
    ];

    let currentMsgIdx = 0;
    setProgressMsg(messages[currentMsgIdx]);
    const timer = setInterval(() => {
      currentMsgIdx++;
      if (currentMsgIdx < messages.length) {
        setProgressMsg(messages[currentMsgIdx]);
      }
    }, 450);

    try {
      // Send past 12 candlesticks for rich context
      const payloadCandles = candles.slice(-12);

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

      clearInterval(timer);

      if (!response.ok) {
        throw new Error("Pattern recognition API failed. Server is unresponsive.");
      }

      const result = await response.json();
      setInsight(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to successfully complete Gemini pattern analysis.");
    } finally {
      clearInterval(timer);
      setLoading(false);
    }
  };

  return (
    <div className={`p-6 border-2 transition-all ${
      isDark 
        ? "bg-neutral-950 border-neutral-800 text-neutral-200" 
        : "bg-white border-neutral-900 text-neutral-950"
    }`} id="ai-pattern-card">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-3">
        <div>
          <span className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-neutral-500">COGNITIVE PATTERN RECOGNITION</span>
          <h2 className="text-xl font-mono tracking-tight font-black uppercase">
            <span className="text-amber-500 font-bold">★ COGNITIVE WICK ANALYZER</span>
          </h2>
        </div>

        <button
          onClick={runAnalyzeTask}
          disabled={loading || candles.length === 0}
          className={`py-3 px-6 font-black font-mono text-[11px] uppercase tracking-widest transition disabled:opacity-50 border cursor-pointer ${
            isDark 
              ? "bg-white text-black border-white hover:bg-neutral-200" 
              : "bg-black text-white border-black hover:opacity-90"
          }`}
        >
          {loading ? "Analyzing Wicks..." : "Identify Chart Patterns (Gemini AI)"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Help Description Column on Left */}
        <div className="md:col-span-4 flex flex-col gap-4 font-mono text-xs">
          <div className={`p-4 border ${isDark ? "border-neutral-800 bg-neutral-900/40" : "border-neutral-300 bg-neutral-50"}`}>
            <h3 className="font-black mb-2 flex items-center gap-1.5 uppercase text-[10px] tracking-wider text-neutral-400">
              <Compass className="w-4 h-4 text-sky-400" />
              WIck Volatility Advisor
            </h3>
            <p className="opacity-75 leading-relaxed text-[11px] mb-3">
              During high-volatility market events, traditional indicators lag. 
              The Gemini API acts as an AI quant core to process candlesticks, discovering hidden volume profile blocks, wick absorptions, and demand pools in real-time.
            </p>
            <div className="flex flex-col gap-1.5 opacity-90 font-bold text-[10px] tracking-wide uppercase">
              <span className="flex items-center gap-1.5 text-neutral-500">
                <span className="w-1.5 h-1.5 bg-sky-400"></span> Volume Spread Analysis
              </span>
              <span className="flex items-center gap-1.5 text-neutral-500">
                <span className="w-1.5 h-1.5 bg-sky-400"></span> Stop-Hunting Zones
              </span>
              <span className="flex items-center gap-1.5 text-neutral-500">
                <span className="w-1.5 h-1.5 bg-sky-400"></span> Classical Wick Absorptions
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic loading states or JSON returns displays on Right */}
        <div className="md:col-span-8 flex flex-col justify-center min-h-[180px]">
          {loading ? (
            <div className="text-center flex flex-col items-center justify-center gap-3">
              {/* Spinner */}
              <div className="w-10 h-10 border-4 border-neutral-700/20 border-t-amber-500 rounded-none animate-spin"></div>
              <div className="font-mono text-xs font-black uppercase tracking-widest text-amber-500 mt-1">{progressMsg}</div>
              <span className="font-mono text-[9px] opacity-45 uppercase">Scanning Candle Wick Matrix...</span>
            </div>
          ) : error ? (
            <div className="p-4 border-2 border-rose-500 bg-rose-500/5 text-rose-500 font-mono text-xs flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <div>
                <span className="font-black uppercase tracking-wider block">Error Processing Request:</span>
                {error}
              </div>
            </div>
          ) : insight ? (
            <div className="flex flex-col gap-4 animate-fade-in font-mono text-xs">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b pb-2 border-neutral-800 dark:border-neutral-300">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500">DETECTED STRUCTURE:</span>
                  <span className={`px-3 py-1 font-black uppercase text-xs ${
                    insight.trendResolution === "BULLISH" 
                      ? "bg-emerald-500 text-white" 
                      : insight.trendResolution === "BEARISH"
                        ? "bg-rose-500 text-white"
                        : "bg-neutral-500 text-white"
                  }`}>
                    {insight.patternName} ({insight.trendResolution})
                  </span>
                </div>

                <div className="flex items-center gap-1 font-black text-sm">
                  <span className="opacity-45 text-[10px] uppercase">Confidence Match:</span>
                  <span className="text-amber-500">{insight.confidence}%</span>
                </div>
              </div>

              {/* Psychology panel */}
              <div className={`p-4 border ${isDark ? "bg-[#101010] border-neutral-850" : "bg-neutral-50 border-neutral-300"}`}>
                <span className="block text-[10px] uppercase text-neutral-400 font-black tracking-wider mb-1">Volume Spread & Wick Psychology</span>
                <p className="opacity-80 leading-relaxed text-[11.5px]">{insight.marketPsychology}</p>
              </div>

              {/* Actionable Trigger parameters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500">Actionable Strategy</span>
                  <div className={`p-3 border font-black uppercase text-[11px] tracking-wide ${isDark ? "bg-neutral-900 border-neutral-800" : "bg-neutral-100 border-neutral-300"}`}>
                    {insight.actionableStep}
                  </div>
                </div>

                <div className="flex flex-col gap-1 justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500">Absolute Parameter Regions</span>
                  <div className="grid grid-cols-2 gap-2 font-black font-mono">
                    <div className="p-3 border-2 border-rose-500 bg-rose-500/5 text-rose-500 text-center">
                      <span className="block text-[9px] font-normal text-neutral-500 mb-1">STOP-LOSS (SL)</span>
                      ₹{insight.stopLoss.toLocaleString()}
                    </div>
                    <div className="p-3 border-2 border-emerald-500 bg-emerald-500/5 text-emerald-500 text-center">
                      <span className="block text-[9px] font-normal text-neutral-500 mb-1">TARGET LIMIT</span>
                      ₹{insight.targetPrice.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className={`p-8 border border-dashed text-center font-mono text-xs text-neutral-400 ${isDark ? "border-neutral-800" : "border-neutral-300 shadow-inner"}`}>
              No active analysis running. Please click the button above to execute high-fidelity Gemini Wick-analysis parameters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
