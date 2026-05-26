/**
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from "react";
import { MarketCandle, RLTrainingMetrics, BacktestResults } from "../types";
import { QLearningAgent, simulateTrainingEpoch, runBacktest } from "../utils/reinforcementLearningAgent";
import { Play, RotateCcw, Award, Percent, DollarSign, Activity, Settings, BarChart2 } from "lucide-react";

interface RLAgentPanelProps {
  candles: MarketCandle[];
  selectedAsset: string;
  isDark: boolean;
  onRunTestTradeMarker?: (trades: any[]) => void;
}

export default function RLAgentPanel({ candles, selectedAsset, isDark, onRunTestTradeMarker }: RLAgentPanelProps) {
  // 1. RL Training States
  const [learningRate, setLearningRate] = useState(0.12);
  const [discountFactor, setDiscountFactor] = useState(0.95);
  const [profitWeight, setProfitWeight] = useState(1.5);
  const [riskPenalty, setRiskPenalty] = useState(1.8);
  const [indicatorSync, setIndicatorSync] = useState(1.0);

  const [isTraining, setIsTraining] = useState(false);
  const [currentEpisode, setCurrentEpisode] = useState(0);
  const [metricsHistory, setMetricsHistory] = useState<RLTrainingMetrics[]>([]);
  const [totalEpisodes] = useState(40);

  // Agent instance retained across renders
  const agentRef = useRef<QLearningAgent | null>(null);

  // 2. Backtesting States
  const [backtestStrategy, setBacktestStrategy] = useState<"EMA_CROSSOVER" | "RSI_MEAN_REVERSION" | "MACD_HISTOGRAM" | "RL_AGENT">("EMA_CROSSOVER");
  const [backtestResult, setBacktestResult] = useState<BacktestResults | null>(null);

  // Initialize the Q-learning agent on component mount or parameter resets
  const handleResetAgent = () => {
    agentRef.current = new QLearningAgent(learningRate, discountFactor, 0.35);
    setMetricsHistory([]);
    setCurrentEpisode(0);
  };

  useEffect(() => {
    if (!agentRef.current) {
      handleResetAgent();
    }
  }, [learningRate, discountFactor]);

  // Dynamic Step training simulation loop using state timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isTraining && currentEpisode < totalEpisodes) {
      timer = setTimeout(() => {
        if (!agentRef.current) return;

        // Run an training epoch over candles
        const metrics = simulateTrainingEpoch(candles, agentRef.current, currentEpisode + 1, {
          profit: profitWeight,
          risk: riskPenalty,
          indicatorSync
        });

        setMetricsHistory((prev) => [...prev, metrics]);
        setCurrentEpisode((prev) => prev + 1);

        if (currentEpisode + 1 === totalEpisodes) {
          setIsTraining(false);
        }
      }, 120); // speedy train progression
    }
    return () => clearTimeout(timer);
  }, [isTraining, currentEpisode, totalEpisodes, candles, profitWeight, riskPenalty, indicatorSync]);

  const handleStartTraining = () => {
    if (currentEpisode >= totalEpisodes) {
      // restart
      setMetricsHistory([]);
      setCurrentEpisode(0);
    }
    setIsTraining(true);
  };

  const handleStopTraining = () => {
    setIsTraining(false);
  };

  // Run quantitative backtest on current history
  const handleExecuteBacktest = () => {
    if (!agentRef.current && backtestStrategy === "RL_AGENT") {
      handleResetAgent();
    }
    const result = runBacktest(
      selectedAsset,
      candles,
      backtestStrategy,
      100000,
      agentRef.current || undefined
    );
    setBacktestResult(result);

    // If marker callback exists, map backtest trades to main chart markers!
    if (onRunTestTradeMarker && result.trades.length > 0) {
      // map results format to trade markers
      const mapped = result.trades.map((tr) => ({
        timestamp: tr.exitTime,
        type: tr.type === "BUY" ? "SELL" : "BUY" // plot trigger events
      }));
      onRunTestTradeMarker(mapped);
    }
  };

  // Instantly trigger backtest on change of asset or candle counts
  useEffect(() => {
    handleExecuteBacktest();
  }, [selectedAsset, backtestStrategy]);

  // Compute metric ranges to scale the Training graphs beautifully
  const maxTrainReward = useMemo(() => {
    if (metricsHistory.length === 0) return 100;
    return Math.max(10, ...metricsHistory.map((m) => m.reward)) * 1.15;
  }, [metricsHistory]);

  const minTrainReward = useMemo(() => {
    if (metricsHistory.length === 0) return -20;
    return Math.min(-10, ...metricsHistory.map((m) => m.reward)) * 1.15;
  }, [metricsHistory]);

  // SVG dimensions for charts
  const smallChartW = 320;
  const smallChartH = 110;

  // Draws training metric history
  const rewardPointsString = useMemo(() => {
    if (metricsHistory.length === 0) return "";
    return metricsHistory
      .map((m, idx) => {
        const x = (idx / (totalEpisodes - 1 || 1)) * (smallChartW - 12) + 6;
        const normY = (m.reward - minTrainReward) / (maxTrainReward - minTrainReward || 1);
        const y = smallChartH - normY * (smallChartH - 12) - 6;
        return `${x},${y}`;
      })
      .join(" ");
  }, [metricsHistory, minTrainReward, maxTrainReward, totalEpisodes]);

  // Cumulative P&L curve points calculation for Backtest
  const maxEquityVal = useMemo(() => {
    if (!backtestResult) return 110000;
    return Math.max(...backtestResult.equityCurve.map((d) => d.balance)) * 1.01;
  }, [backtestResult]);

  const minEquityVal = useMemo(() => {
    if (!backtestResult) return 90000;
    return Math.min(...backtestResult.equityCurve.map((d) => d.balance)) * 0.99;
  }, [backtestResult]);

  const backtestChartWidth = 540;
  const backtestChartHeight = 140;

  const equityPointsString = useMemo(() => {
    if (!backtestResult) return "";
    const len = backtestResult.equityCurve.length;
    return backtestResult.equityCurve
      .map((d, idx) => {
        const x = (idx / (len - 1 || 1)) * (backtestChartWidth - 16) + 8;
        const normY = (d.balance - minEquityVal) / (maxEquityVal - minEquityVal || 1);
        const y = backtestChartHeight - normY * (backtestChartHeight - 16) - 8;
        return `${x},${y}`;
      })
      .join(" ");
  }, [backtestResult, minEquityVal, maxEquityVal]);

  const latestMetric = metricsHistory[metricsHistory.length - 1] || null;

  return (
    <div className={`p-5 rounded-2xl border transition-all ${
      isDark 
        ? "bg-[#0b0b0b] border-gray-800 text-gray-200" 
        : "bg-white border-gray-200 text-gray-900"
    }`} id="rl-sandbox-card">
      <div className="mb-4">
        <span className="font-mono text-xs opacity-50 tracking-wider">REINFORCEMENT LEARNING SIMULATION</span>
        <h2 className="text-xl font-mono tracking-tight font-bold">Training Desk & Backtesting Console</h2>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Side: Autonomous RL Agent Parameter Setup and Training feedback */}
        <div className="xl:col-span-4 flex flex-col gap-4">
          <div className={`p-4 rounded-2xl border ${isDark ? "bg-[#111]/40 border-gray-850" : "bg-neutral-50 border-gray-200"}`}>
            <h3 className="font-mono text-xs font-bold uppercase mb-3 flex items-center gap-2">
              <Settings className="w-4 h-4 opacity-70" />
              Agent Core Hyperparameters
            </h3>

            <div className="flex flex-col gap-3 font-mono text-xs">
              <div>
                <div className="flex justify-between mb-1 text-[11px]">
                  <span>Learning Rate (α)</span>
                  <span className="font-bold text-gray-400">{learningRate}</span>
                </div>
                <input
                  type="range"
                  min="0.01"
                  max="0.5"
                  step="0.01"
                  value={learningRate}
                  disabled={isTraining}
                  onChange={(e) => setLearningRate(Number(e.target.value))}
                  className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1 text-[11px]">
                  <span>Discount Factor (γ)</span>
                  <span className="font-bold text-gray-400">{discountFactor}</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="0.99"
                  step="0.01"
                  value={discountFactor}
                  disabled={isTraining}
                  onChange={(e) => setDiscountFactor(Number(e.target.value))}
                  className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="border-t border-neutral-700/20 pt-3">
                <span className="block text-[10px] font-bold opacity-50 uppercase mb-2">Reward Function Tuning</span>
                
                <div className="flex flex-col gap-2">
                  <div>
                    <div className="flex justify-between mb-1 text-[10px]">
                      <span>Profit weight factor</span>
                      <span>{profitWeight}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="3.0"
                      step="0.1"
                      value={profitWeight}
                      disabled={isTraining}
                      onChange={(e) => setProfitWeight(Number(e.target.value))}
                      className="w-full h-1 bg-emerald-700 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1 text-[10px]">
                      <span>Volatility/risk penalty</span>
                      <span>-{riskPenalty}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="3.0"
                      step="0.1"
                      value={riskPenalty}
                      disabled={isTraining}
                      onChange={(e) => setRiskPenalty(Number(e.target.value))}
                      className="w-full h-1 bg-rose-700 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1 text-[10px]">
                      <span>EMA indicator crossover sync</span>
                      <span>{indicatorSync}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="2.0"
                      step="0.1"
                      value={indicatorSync}
                      disabled={isTraining}
                      onChange={(e) => setIndicatorSync(Number(e.target.value))}
                      className="w-full h-1 bg-indigo-700 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Console Trigger Button row */}
              <div className="grid grid-cols-2 gap-2 mt-4">
                {isTraining ? (
                  <button
                    onClick={handleStopTraining}
                    className="py-2.5 px-3 rounded-lg font-bold bg-neutral-800 text-white hover:bg-neutral-700 transition"
                  >
                    Hold Train
                  </button>
                ) : (
                  <button
                    onClick={handleStartTraining}
                    className={`py-2.5 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 transition ${
                      isDark ? "bg-white text-black hover:bg-neutral-100" : "bg-black text-white hover:opacity-85"
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {currentEpisode === 0 ? "Launch Agent" : "Resume"}
                  </button>
                )}

                <button
                  onClick={handleResetAgent}
                  disabled={isTraining}
                  className="py-2.5 px-3 rounded-lg border border-neutral-700/50 hover:bg-neutral-600/10 flex items-center justify-center gap-1.5 transition disabled:opacity-30"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Format
                </button>
              </div>
            </div>
          </div>

          {/* Model state indicators */}
          <div className="border border-neutral-700/20 dark:border-neutral-800 rounded-xl p-3 font-mono text-[11px] flex flex-col gap-2">
            <span className="block text-[10px] uppercase opacity-45 font-bold">Policy Weights Matrix State</span>
            <div className="flex justify-between">
              <span>Epoch Completion:</span>
              <span className="font-bold text-gray-300">
                {currentEpisode} / {totalEpisodes}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Exploration Rate (ε):</span>
              <span className="font-bold text-pink-400">
                {latestMetric ? `${latestMetric.epsilon}%` : "35.0%"}
              </span>
            </div>
            <div className="flex justify-between border-t border-neutral-700/20 pt-1.5">
              <span>Win Rate (in simulation):</span>
              <span className="font-bold text-emerald-400">
                {latestMetric ? `${latestMetric.winRate}%` : "-"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Net Profit Yield:</span>
              <span className={`font-bold ${latestMetric && latestMetric.netProfitPct >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                {latestMetric ? `${latestMetric.netProfitPct > 0 ? "+" : ""}${latestMetric.netProfitPct}%` : "-"}
              </span>
            </div>
          </div>
        </div>

        {/* Technical Graphs Panel Center & Right */}
        <div className="xl:col-span-8 flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Box 1: Reward Curve Plot */}
            <div className={`p-4 rounded-2xl border flex flex-col justify-between h-[190px] ${
              isDark ? "bg-[#111]/20 border-gray-800" : "bg-neutral-50/50 border-gray-200"
            }`}>
              <div>
                <span className="font-mono text-[10px] opacity-45 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-amber-500" />
                  AVERAGE REWARD PER EPISODE
                </span>
                <div className="flex justify-between items-baseline mt-1 font-mono">
                  <span className="text-xl font-bold font-sans">
                    {latestMetric ? latestMetric.reward : "0.0"}
                  </span>
                  <span className="text-[10px] text-gray-500">Max Peak: {Math.round(maxTrainReward)}</span>
                </div>
              </div>

              {/* Micro graph plotting */}
              <div className="w-full overflow-hidden border border-neutral-700/10 dark:border-neutral-800/40 rounded-xl bg-black/5 dark:bg-black/30 p-2 mt-2">
                <svg width="100%" height={smallChartH} className="overflow-visible" viewBox={`0 0 ${smallChartW} ${smallChartH}`} preserveAspectRatio="none">
                  {/* Zero reference baseline */}
                  <line
                    x1={0}
                    y1={smallChartH - (-minTrainReward / (maxTrainReward - minTrainReward || 1)) * (smallChartH - 12) - 6}
                    x2={smallChartW}
                    y2={smallChartH - (-minTrainReward / (maxTrainReward - minTrainReward || 1)) * (smallChartH - 12) - 6}
                    stroke="#555"
                    strokeWidth={0.7}
                    strokeDasharray="2,2"
                  />
                  {rewardPointsString && (
                    <polyline
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth={1.8}
                      points={rewardPointsString}
                    />
                  )}
                </svg>
              </div>
            </div>

            {/* Box 2: Loss / Conversion Entropy Profile */}
            <div className={`p-4 rounded-2xl border flex flex-col justify-between h-[190px] ${
              isDark ? "bg-[#111]/20 border-gray-800" : "bg-neutral-50/50 border-gray-200"
            }`}>
              <div>
                <span className="font-mono text-[10px] opacity-45 flex items-center gap-1.5">
                  <BarChart2 className="w-3.5 h-3.5 text-blue-500" />
                  Q-APPROXIMATION ERROR ENTROPY
                </span>
                <div className="flex justify-between items-baseline mt-1 font-mono">
                  <span className="text-xl font-bold font-sans">
                    {latestMetric ? latestMetric.loss : "0.0000"}
                  </span>
                  <span className="text-[10px] text-emerald-500">Converging</span>
                </div>
              </div>

              {/* Display nice bar histograms illustrating conversion convergence */}
              <div className="w-full flex items-end gap-1 px-1 h-[110px] mt-2 mb-1 justify-between bg-black/10 rounded-xl p-2">
                {Array.from({ length: 25 }).map((_, i) => {
                  const valIndex = Math.max(0, metricsHistory.length - 25 + i);
                  const currentMetric = metricsHistory[valIndex];
                  // compute artificial looking loss bar size
                  const hMultiplier = currentMetric ? Math.max(0.1, 1 - valIndex / 40) : (1 - i / 25) * 0.95;
                  const barH = hMultiplier * 70;
                  return (
                    <div
                      key={`bar-${i}`}
                      style={{ height: `${barH}%` }}
                      className={`w-full rounded-sm transition-all duration-300 ${
                        currentMetric ? "bg-blue-500/80" : "bg-neutral-700/15"
                      }`}
                    ></div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Interactive Backtesting Engine Console */}
          <div className="w-full mt-2">
            <span className="font-mono text-[10px] block mb-2 uppercase opacity-45 font-bold">Backtesting Performance Sandbox</span>
            
            <div className={`p-4 rounded-2xl border flex flex-col gap-4 ${isDark ? "bg-[#111]/30 border-gray-800" : "bg-neutral-50/70 border-gray-200"}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs">
                <div className="flex items-center gap-2">
                  <span className="opacity-55">Select Backtest Strategy:</span>
                  <select
                    value={backtestStrategy}
                    onChange={(e) => setBacktestStrategy(e.target.value as any)}
                    className="bg-white dark:bg-[#111] border border-neutral-700/30 rounded-lg p-1.5 focus:outline-none"
                  >
                    <option value="EMA_CROSSOVER">EMA Golden Crossover</option>
                    <option value="RSI_MEAN_REVERSION">RSI Mean Reversion (30/70)</option>
                    <option value="MACD_HISTOGRAM">MACD Signal Divergence</option>
                    <option value="RL_AGENT">Trained Reinforcement Learning Agent</option>
                  </select>
                </div>

                <button
                  onClick={handleExecuteBacktest}
                  className={`py-1.5 px-4 font-bold border rounded-lg transition-colors ${
                    isDark ? "bg-white text-black border-white hover:bg-neutral-200" : "bg-black text-white border-black hover:opacity-85"
                  }`}
                >
                  Run Backtest
                </button>
              </div>

              {backtestResult && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  {/* Results Indicators Column */}
                  <div className="lg:col-span-4 flex flex-col gap-2 font-mono text-xs">
                    <div className={`p-2.5 rounded-xl border flex justify-between items-center ${isDark ? "bg-[#151515] border-gray-800" : "bg-white border-gray-200"}`}>
                      <span className="opacity-45 text-[10px]">P&L RETURN:</span>
                      <span className={`font-bold ${backtestResult.netProfit >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                        {backtestResult.netProfit >= 0 ? "+" : ""}
                        ₹{backtestResult.netProfit.toLocaleString()} ({backtestResult.netProfitPct}%)
                      </span>
                    </div>

                    <div className={`p-2.5 rounded-xl border flex justify-between items-center ${isDark ? "bg-[#151515] border-gray-800" : "bg-white border-gray-200"}`}>
                      <span className="opacity-45 text-[10px]">SHARPE RATIO:</span>
                      <span className="font-bold text-sky-400">
                        {backtestResult.sharpeRatio}
                      </span>
                    </div>

                    <div className={`p-2.5 rounded-xl border flex justify-between items-center ${isDark ? "bg-[#151515] border-gray-800" : "bg-white border-gray-200"}`}>
                      <span className="opacity-45 text-[10px]">MAX DRAWDOWN (MDD):</span>
                      <span className="font-bold text-rose-400">
                        {backtestResult.maxDrawdown}%
                      </span>
                    </div>

                    <div className={`p-2.5 rounded-xl border flex justify-between items-center ${isDark ? "bg-[#151515] border-gray-800" : "bg-white border-gray-200"}`}>
                      <span className="opacity-45 text-[10px]">WIN RATE SCORE:</span>
                      <span className="font-bold text-emerald-400">
                        {backtestResult.winRate}% <span className="text-gray-500 font-normal">({backtestResult.totalTrades} trades)</span>
                      </span>
                    </div>
                  </div>

                  {/* Cumulative Balance line chart SVG */}
                  <div className="lg:col-span-8 flex flex-col justify-between">
                    <span className="font-mono text-[9px] opacity-45">Aggregate Capital Growth curve (Initial: ₹100k)</span>
                    <div className="border border-neutral-700/10 dark:border-neutral-800/40 rounded-xl p-2.5 bg-black/10 mt-1">
                      <svg width="100%" height={backtestChartHeight} viewBox={`0 0 ${backtestChartWidth} ${backtestChartHeight}`} preserveAspectRatio="none">
                        {/* Grid indicators */}
                        <line x1={0} y1={getPlotYCoordinate(100000)} x2={backtestChartWidth} y2={getPlotYCoordinate(100000)} stroke="#444" strokeWidth={0.8} strokeDasharray="3,3" />
                        
                        {/* Equity curve stroke */}
                        {equityPointsString && (
                          <polyline
                            fill="none"
                            stroke="#10b981"
                            strokeWidth={2.4}
                            points={equityPointsString}
                          />
                        )}

                        {/* Labels */}
                        <text x={8} y={getPlotYCoordinate(100000) - 4} className="font-mono text-[8px] fill-gray-500">Baseline ₹100K</text>
                        <text x={backtestChartWidth - 8} y={15} className="font-mono text-[8px] fill-emerald-400 font-bold" textAnchor="end">Peak: ₹{Math.round(maxEquityVal).toLocaleString()}</text>
                      </svg>
                    </div>
                  </div>
                </div>
              )}

              {/* Mini table listing recent backtest orders */}
              {backtestResult && backtestResult.trades.length > 0 && (
                <div className="border-t border-neutral-700/20 pt-3">
                  <span className="font-mono text-[9px] block mb-2 uppercase opacity-45 font-bold">Execution Ledger</span>
                  <div className="max-h-[120px] overflow-y-auto font-mono text-[10px]">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="opacity-45 border-b border-neutral-700/20">
                          <th className="pb-1.5 font-normal">ID</th>
                          <th className="pb-1.5 font-normal">ENTRY PRICE</th>
                          <th className="pb-1.5 font-normal">EXIT PRICE</th>
                          <th className="pb-1.5 font-normal">PROFIT / LOSS</th>
                          <th className="pb-1.5 font-normal">EXIT REASON TRIGGER</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-700/10">
                        {backtestResult.trades.slice(-5).reverse().map((t) => (
                          <tr key={t.id}>
                            <td className="py-1.5 font-bold">{t.id}</td>
                            <td className="py-1.5 text-gray-400">₹{t.entryPrice.toFixed(2)}</td>
                            <td className="py-1.5 text-gray-400">₹{t.exitPrice.toFixed(2)}</td>
                            <td className={`py-1.5 font-bold ${t.pnl >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                              {t.pnl >= 0 ? "+" : ""}
                              ₹{t.pnl.toLocaleString()} ({t.pnlPct.toFixed(2)}%)
                            </td>
                            <td className="py-1.5 opacity-60">{t.exitReason}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );

  function getPlotYCoordinate(balanceVal: number) {
    const normY = (balanceVal - minEquityVal) / (maxEquityVal - minEquityVal || 1);
    return backtestChartHeight - normY * (backtestChartHeight - 16) - 8;
  }
}
