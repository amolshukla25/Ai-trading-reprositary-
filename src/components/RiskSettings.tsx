import React from "react";
import { ShieldCheck, Flame, TrendingUp, AlertTriangle } from "lucide-react";

interface RiskSettingsProps {
  isDark: boolean;
  stopLossPoints: number;
  setStopLossPoints: (val: number) => void;
  targetPoints: number;
  setTargetPoints: (val: number) => void;
  trailingPoints: number;
  setTrailingPoints: (val: number) => void;
  maxDailyLoss: number;
  setMaxDailyLoss: (val: number) => void;
  dailyLossIncurred: number;
}

export default function RiskSettings({
  isDark,
  stopLossPoints,
  setStopLossPoints,
  targetPoints,
  setTargetPoints,
  trailingPoints,
  setTrailingPoints,
  maxDailyLoss,
  setMaxDailyLoss,
  dailyLossIncurred
}: RiskSettingsProps) {
  const isLossLimitHit = dailyLossIncurred <= -maxDailyLoss;

  return (
    <div className={`p-5 border-2 rounded-xl transition-all ${
      isDark 
        ? "bg-[#090d0f] border-neutral-800 text-neutral-200" 
        : "bg-white border-neutral-300 text-neutral-900 shadow-md"
    }`} id="risk-settings-panel">
      <div className="flex items-center gap-1.5 border-b border-neutral-850 pb-2.5 mb-4">
        <ShieldCheck className="w-4 h-4 text-[#f59e0b]" />
        <span className="font-mono text-[10px] font-black uppercase tracking-[0.2em] text-[#f59e0b]">
          Risk Sentinel Control Center
        </span>
      </div>

      {isLossLimitHit && (
        <div className="mb-4 p-3 bg-red-950/30 border border-red-800 rounded-lg flex items-start gap-2 animate-pulse">
          <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <div className="text-red-400 font-bold text-xs uppercase tracking-wider">MAX DAILY LOSS LIMIT TRIGGERED</div>
            <p className="text-[10px] text-red-300/80 font-mono mt-0.5">
              Trading operations are frozen. Current session loss (₹{Math.abs(dailyLossIncurred).toFixed(1)}) has exceeded your threshold.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs">
        <div>
          <label className="block text-[9px] font-black uppercase tracking-wider text-neutral-500 mb-1">
            STOP LOSS (POINTS)
          </label>
          <div className="relative">
            <input
              type="number"
              min={0}
              step={1}
              value={stopLossPoints}
              onChange={(e) => setStopLossPoints(Number(e.target.value))}
              disabled={isLossLimitHit}
              className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 pl-3 rounded font-bold focus:outline-none focus:border-[#f59e0b]/55"
              placeholder="e.g. 15"
            />
            <span className="absolute right-2 top-2.5 text-[9px] opacity-40 font-black">PTS</span>
          </div>
        </div>

        <div>
          <label className="block text-[9px] font-black uppercase tracking-wider text-neutral-500 mb-1">
            TARGET TAKE PROFIT
          </label>
          <div className="relative">
            <input
              type="number"
              min={0}
              step={1}
              value={targetPoints}
              onChange={(e) => setTargetPoints(Number(e.target.value))}
              disabled={isLossLimitHit}
              className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 pl-3 rounded font-bold focus:outline-none focus:border-[#f59e0b]/55"
              placeholder="e.g. 30"
            />
            <span className="absolute right-2 top-2.5 text-[9px] opacity-40 font-black">PTS</span>
          </div>
        </div>

        <div>
          <label className="block text-[9px] font-black uppercase tracking-wider text-neutral-500 mb-1">
            TRAILING STOP LOSS
          </label>
          <div className="relative">
            <input
              type="number"
              min={0}
              step={0.5}
              value={trailingPoints}
              onChange={(e) => setTrailingPoints(Number(e.target.value))}
              disabled={isLossLimitHit}
              className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 pl-3 rounded font-bold focus:outline-none focus:border-[#f59e0b]/55"
              placeholder="e.g. 5"
            />
            <span className="absolute right-2 top-2.5 text-[9px] opacity-40 font-black">PTS/TSL</span>
          </div>
        </div>

        <div>
          <label className="block text-[9px] font-black uppercase tracking-wider text-neutral-500 mb-1">
            MAX DAILY LOSS LIMIT
          </label>
          <div className="relative">
            <input
              type="number"
              min={100}
              step={500}
              value={maxDailyLoss}
              onChange={(e) => setMaxDailyLoss(Number(e.target.value))}
              className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 pl-5 rounded font-bold focus:outline-none focus:border-red-500/55 text-red-500"
              placeholder="e.g. 5000"
            />
            <span className="absolute left-2 top-2 text-[10px] text-red-500 font-bold">₹</span>
            <span className="absolute right-2 top-2.5 text-[9px] opacity-40 font-black">INR</span>
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex items-center justify-between text-[10px] font-mono border-t border-neutral-800/40 pt-3">
        <div className="flex items-center gap-1.5 opacity-70">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          <span>Session Net Closed Impact:</span>
          <span className={`font-bold ${dailyLossIncurred >= 0 ? "text-emerald-500" : "text-red-500"}`}>
            ₹{dailyLossIncurred.toLocaleString()}
          </span>
        </div>
        <div className="opacity-40 text-right uppercase tracking-[0.1em]">
          Auto Exit triggers monitored on every LTP tick.
        </div>
      </div>
    </div>
  );
}
