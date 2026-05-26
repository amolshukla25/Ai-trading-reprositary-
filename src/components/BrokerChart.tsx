/**
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { MarketCandle, TradePosition } from "../types";
import { Eye, EyeOff, ZoomIn, ZoomOut, MoveLeft, MoveRight } from "lucide-react";

interface BrokerChartProps {
  candles: MarketCandle[];
  trades: TradePosition[] | any[]; // either active or historic trades to plot
  selectedAsset: string;
  isDark: boolean;
  selectedTimeframe: string;
  onTimeframeChange: (tf: string) => void;
}

export default function BrokerChart({
  candles,
  trades,
  selectedAsset,
  isDark,
  selectedTimeframe,
  onTimeframeChange
}: BrokerChartProps) {
  // Configurable visibility flags
  const [showEma, setShowEma] = useState(true);
  const [indicatorPanel, setIndicatorPanel] = useState<"RSI" | "MACD">("RSI");
  const [chartType, setChartType] = useState<"CANDLE" | "LINE">("CANDLE");
  const [chartSource, setChartSource] = useState<"LOCAL" | "TRADINGVIEW">("LOCAL");

  const getTradingViewSymbol = (ticker: string) => {
    const mapping: Record<string, string> = {
      "NIFTY-50": "NSE:NIFTY",
      "BTC-USD": "BINANCE:BTCUSDT",
      "ETH-USD": "BINANCE:ETHUSDT",
      "EUR-USD": "FX:EURUSD",
      "GOLD": "TVC:GOLD",
      "CRUDEOIL": "NYMEX:CL1!",
      "RELIANCE": "NSE:RELIANCE",
      "TCS": "NSE:TCS",
      "HDFCBANK": "NSE:HDFCBANK",
      "ICICIBANK": "NSE:ICICIBANK",
      "INFYS": "NSE:INFY",
      "BHARTIARTL": "NSE:BHARTIARTL",
      "SBIN": "NSE:SBIN",
      "ITC": "NSE:ITC",
      "HINDUNILVR": "NSE:HINDUNILVR",
      "LT": "NSE:LT",
      "AXISBANK": "NSE:AXISBANK",
      "ADANIENT": "NSE:ADANIENT",
      "BAJFINANCE": "NSE:BAJFINANCE",
      "MARUTI": "NSE:MARUTI",
      "SUNPHARMA": "NSE:SUNPHARMA",
      "HCLTECH": "NSE:HCLTECH",
      "TATAMOTORS": "NSE:TATAMOTORS",
      "NTPC": "NSE:NTPC",
      "TITAN": "NSE:TITAN",
      "COALINDIA": "NSE:COALINDIA",
      "KOTAKBANK": "NSE:KOTAKBANK",
      "POWERGRID": "NSE:POWERGRID",
      "ULTRACEMCO": "NSE:ULTRACEMCO",
      "ONGC": "NSE:ONGC",
      "M&M": "NSE:M_M",
      "JSWSTEEL": "NSE:JSWSTEEL",
      "ADANIPORTS": "NSE:ADANIPORTS",
      "TATASTEEL": "NSE:TATASTEEL",
      "WIPRO": "NSE:WIPRO",
      "ASIANPAINT": "NSE:ASIANPAINT",
      "HINDALCO": "NSE:HINDALCO",
      "GRASIM": "NSE:GRASIM",
      "LTIM": "NSE:LTIM",
      "TECHM": "NSE:TECHM",
      "TATACONSUM": "NSE:TATACONSUM",
      "CIPLA": "NSE:CIPLA",
      "NESTLEIND": "NSE:NESTLEIND",
      "APOLLOHOSP": "NSE:APOLLOHOSP",
      "EICHERMOT": "NSE:EICHERMOT",
      "DIVISLAB": "NSE:DIVISLAB",
      "BAJAJA-FINSV": "NSE:BAJAJFINSV",
      "BAJAJFINSV": "NSE:BAJAJFINSV",
      "SBILIFE": "NSE:SBILIFE",
      "BPCL": "NSE:BPCL",
      "BRITANNIA": "NSE:BRITANNIA",
      "HEROCOTO": "NSE:HEROMOTOCO",
      "DRREDDY": "NSE:DRREDDY",
      "INDUSINDBK": "NSE:INDUSINDBK",
      "BAJAJ-AUTO": "NSE:BAJAJ_AUTO",
      "SHRIRAMFIN": "NSE:SHRIRAMFIN",
      "HDFCLIFE": "NSE:HDFCLIFE",
    };
    if (mapping[ticker]) return mapping[ticker];
    return `NSE:${ticker}`;
  };

  const getTradingViewInterval = (tf: string) => {
    switch (tf) {
      case "5M": return "5";
      case "1H": return "60";
      case "1D": return "D";
      case "1Y": return "D";
      default: return "5";
    }
  };
  
  // Chart view limits state (for pan and zoom)
  const [visibleCount, setVisibleCount] = useState(40);
  const [startIndex, setStartIndex] = useState<number | null>(null);

  // Auto-set optimal initial visible bars based on selected timeframe
  React.useEffect(() => {
    if (selectedTimeframe === "1Y") {
      setVisibleCount(120); // 120 daily bars is a beautiful default view for 1-year chart
    } else if (selectedTimeframe === "1D") {
      setVisibleCount(80);
    } else {
      setVisibleCount(40);
    }
    setStartIndex(null); // Reset index to scroll to end (latest candles)
  }, [selectedTimeframe]);

  // Hover tracker
  const [hoveredCandle, setHoveredCandle] = useState<MarketCandle | null>(null);
  const [mouseX, setMouseX] = useState<number | null>(null);

  // Drag to Pan state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState<number | null>(null);
  const [dragStartStartIndex, setDragStartStartIndex] = useState<number | null>(null);

  React.useEffect(() => {
    if (isDragging) {
      const handleGlobalMouseUp = () => {
        setIsDragging(false);
        setDragStartX(null);
        setDragStartStartIndex(null);
      };
      window.addEventListener("mouseup", handleGlobalMouseUp);
      return () => {
        window.removeEventListener("mouseup", handleGlobalMouseUp);
      };
    }
  }, [isDragging]);

  // Compute the index window correctly
  const dataLength = candles.length;
  const currentStartIndex = useMemo(() => {
    if (startIndex !== null) {
      return Math.min(dataLength - visibleCount, Math.max(0, startIndex));
    }
    return Math.max(0, dataLength - visibleCount);
  }, [dataLength, visibleCount, startIndex]);

  const visibleCandles = useMemo(() => {
    return candles.slice(currentStartIndex, currentStartIndex + visibleCount);
  }, [candles, currentStartIndex, visibleCount]);

  // Adjust viewport boundaries
  const handleZoom = (factor: number) => {
    setVisibleCount((prev) => {
      const newVal = Math.round(prev * factor);
      return Math.min(Math.max(15, newVal), Math.min(100, dataLength));
    });
  };

  const handlePan = (shift: number) => {
    setStartIndex((prev) => {
      const base = prev !== null ? prev : dataLength - visibleCount;
      const target = base + shift;
      return Math.min(dataLength - visibleCount, Math.max(0, target));
    });
  };

  // Math sizing metrics for the SVG drawing
  const svgWidth = 800;
  const mainSvgHeight = 280;
  const indicatorSvgHeight = 100;
  
  const rightAxisWidth = 65;
  const chartWidth = svgWidth - rightAxisWidth;

  const minPrice = useMemo(() => {
    if (visibleCandles.length === 0) return 0;
    let min = Math.min(...visibleCandles.map((c) => c.low));
    // include EMA values in scale bounds if EMA is enabled
    if (showEma) {
      const emas = visibleCandles.flatMap((c) => [c.emaShort || min, c.emaLong || min]);
      min = Math.min(min, ...emas);
    }
    return min * 0.998;
  }, [visibleCandles, showEma]);

  const maxPrice = useMemo(() => {
    if (visibleCandles.length === 0) return 0;
    let max = Math.max(...visibleCandles.map((c) => c.high));
    if (showEma) {
      const emas = visibleCandles.flatMap((c) => [c.emaShort || max, c.emaLong || max]);
      max = Math.max(max, ...emas);
    }
    return max * 1.002;
  }, [visibleCandles, showEma]);

  const priceRange = maxPrice - minPrice || 1;

  // Converts coordinate values on chart to pixel scales
  const getX = (index: number) => (index / (visibleCount - 1 || 1)) * (chartWidth - 20) + 10;
  const getY = (price: number) => mainSvgHeight - ((price - minPrice) / priceRange) * (mainSvgHeight - 30) - 15;

  // SVG Render arrays for EMA paths
  const emaShortPoints = useMemo(() => {
    return visibleCandles
      .map((c, idx) => (c.emaShort ? `${getX(idx)},${getY(c.emaShort)}` : ""))
      .filter(Boolean)
      .join(" ");
  }, [visibleCandles, minPrice, maxPrice, visibleCount]);

  const emaLongPoints = useMemo(() => {
    return visibleCandles
      .map((c, idx) => (c.emaLong ? `${getX(idx)},${getY(c.emaLong)}` : ""))
      .filter(Boolean)
      .join(" ");
  }, [visibleCandles, minPrice, maxPrice, visibleCount]);

  // SVG Line path and closed polygon area for line-chart rendering style
  const linePoints = useMemo(() => {
    return visibleCandles
      .map((c, idx) => `${getX(idx)},${getY(c.close)}`)
      .join(" ");
  }, [visibleCandles, minPrice, maxPrice, visibleCount]);

  const areaPoints = useMemo(() => {
    if (visibleCandles.length === 0) return "";
    const startX = getX(0);
    const endX = getX(visibleCandles.length - 1);
    const bottomY = mainSvgHeight - 15;
    const path = visibleCandles.map((c, idx) => `${getX(idx)},${getY(c.close)}`).join(" L ");
    return `M ${startX},${bottomY} L ${path} L ${endX},${bottomY} Z`;
  }, [visibleCandles, minPrice, maxPrice, visibleCount]);

  // Indicator Min/Max metrics
  const minIndicator = useMemo(() => {
    if (indicatorPanel === "RSI") return 0;
    // MACD logic
    const vals = visibleCandles.flatMap((c) => [c.macd || 0, c.macdSignal || 0, c.macdHist || 0]);
    return Math.min(-0.1, ...vals) * 1.1;
  }, [visibleCandles, indicatorPanel]);

  const maxIndicator = useMemo(() => {
    if (indicatorPanel === "RSI") return 100;
    const vals = visibleCandles.flatMap((c) => [c.macd || 0, c.macdSignal || 0, c.macdHist || 0]);
    return Math.max(0.1, ...vals) * 1.1;
  }, [visibleCandles, indicatorPanel]);

  const indicatorRange = maxIndicator - minIndicator || 1;
  const getIndicatorY = (val: number) =>
    indicatorSvgHeight - ((val - minIndicator) / indicatorRange) * (indicatorSvgHeight - 16) - 8;

  // Indicator paths calculations
  const rsiPoints = useMemo(() => {
    if (indicatorPanel !== "RSI") return "";
    return visibleCandles
      .map((c, idx) => (c.rsi ? `${getX(idx)},${getIndicatorY(c.rsi)}` : ""))
      .filter(Boolean)
      .join(" ");
  }, [visibleCandles, indicatorPanel, minIndicator, maxIndicator, visibleCount]);

  const macdPoints = useMemo(() => {
    if (indicatorPanel !== "MACD") return "";
    return visibleCandles
      .map((c, idx) => (c.macd !== undefined ? `${getX(idx)},${getIndicatorY(c.macd)}` : ""))
      .filter(Boolean)
      .join(" ");
  }, [visibleCandles, indicatorPanel, minIndicator, maxIndicator, visibleCount]);

  const macdSignalPoints = useMemo(() => {
    if (indicatorPanel !== "MACD") return "";
    return visibleCandles
      .map((c, idx) => (c.macdSignal !== undefined ? `${getX(idx)},${getIndicatorY(c.macdSignal)}` : ""))
      .filter(Boolean)
      .join(" ");
  }, [visibleCandles, indicatorPanel, minIndicator, maxIndicator, visibleCount]);

  // Map any trades that happened in our visible time range
  const visibleTrades = useMemo(() => {
    return trades.filter((trade) => {
      const matchIdx = candles.findIndex((c) => c.timestamp === trade.timestamp);
      return matchIdx >= currentStartIndex && matchIdx < currentStartIndex + visibleCount;
    });
  }, [trades, candles, currentStartIndex, visibleCount]);

  // Real-time price tracker helpers
  const latestPrice = useMemo(() => {
    if (candles.length === 0) return 0;
    return candles[candles.length - 1].close;
  }, [candles]);

  const latestPrevClose = useMemo(() => {
    if (candles.length < 2) return 0;
    return candles[candles.length - 2].close;
  }, [candles]);

  // Keyboard/Hover tracker helpers
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const currX = e.clientX - rect.left;
    setMouseX(currX);

    // map X back to nearest candle index
    const chartContentWidth = chartWidth - 20;
    const relativeX = currX - 10;
    const ratio = relativeX / chartContentWidth;
    const colIdx = Math.round(ratio * (visibleCount - 1));

    if (colIdx >= 0 && colIdx < visibleCandles.length) {
      setHoveredCandle(visibleCandles[colIdx]);
    } else {
      setHoveredCandle(null);
    }

    // Handle drag panning logic
    if (isDragging && dragStartX !== null && dragStartStartIndex !== null) {
      const deltaX = currX - dragStartX;
      const candleWidth = chartContentWidth / (visibleCount - 1 || 1);
      const candlesMoved = Math.round(deltaX / candleWidth);
      const targetStartIndex = dragStartStartIndex - candlesMoved;
      if (targetStartIndex >= dataLength - visibleCount - 1) {
        setStartIndex(null);
      } else {
        setStartIndex(Math.max(0, targetStartIndex));
      }
    }
  };

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    if (e.button !== 0) return; // left click only
    setIsDragging(true);
    const rect = e.currentTarget.getBoundingClientRect();
    const currX = e.clientX - rect.left;
    setDragStartX(currX);
    setDragStartStartIndex(currentStartIndex);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragStartX(null);
    setDragStartStartIndex(null);
  };

  const handleMouseLeave = () => {
    setHoveredCandle(null);
    setMouseX(null);
  };

  const selectedReadout = hoveredCandle || visibleCandles[visibleCandles.length - 1];

  // Price format helper
  const formatPrice = (p: number) => {
    if (!p && p !== 0) return "-";
    return p < 5 ? p.toFixed(4) : p.toFixed(2);
  };

  return (
    <div className={`p-6 border-2 transition-all ${
      isDark 
        ? "bg-neutral-950 border-neutral-800 text-neutral-200" 
        : "bg-white border-neutral-900 text-neutral-950"
    }`} id="broker-chart-card">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-3">
        <div>
          <span className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-neutral-500">CHARTS INTERACTIVE DATA FEED</span>
          <h2 className="text-2xl font-black uppercase tracking-tight">
            {selectedAsset} <span className="opacity-50">/ {selectedTimeframe === "1Y" ? "1-YEAR TIME SERIES" : selectedTimeframe === "1D" ? "DAILY INDEX CHART" : selectedTimeframe === "1H" ? "HOURLY ANALYSIS" : "INTRADAY ANALYSIS"}</span>
          </h2>
        </div>

        {/* Action controls */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Timeframe Selector Button Group */}
          <div className={`flex border p-0.5 rounded-lg font-mono text-[9px] font-black uppercase ${
            isDark ? "border-neutral-800 bg-neutral-900/50" : "border-neutral-200 bg-neutral-100"
          }`}>
            {[
              { id: "5M", label: "5m" },
              { id: "1H", label: "1h" },
              { id: "1D", label: "Daily" },
              { id: "1Y", label: "1 Year" }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => onTimeframeChange(item.id)}
                className={`px-2.5 py-1 cursor-pointer rounded transition-all leading-tight ${
                  selectedTimeframe === item.id
                    ? isDark 
                      ? "bg-emerald-500 text-black font-extrabold shadow-sm" 
                      : "bg-emerald-600 text-white font-extrabold shadow-sm"
                    : isDark 
                      ? "text-zinc-400 hover:text-white font-bold" 
                      : "text-zinc-600 hover:text-black font-bold"
                }`}
                title={`Switch interval to ${item.label}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          
          {/* Chart Source Switcher */}
          <div className="flex border p-1 rounded-lg font-mono text-[10px] font-black uppercase border-amber-500/20 bg-amber-500/5">
            <button
              onClick={() => setChartSource("LOCAL")}
              className={`px-3 py-1 cursor-pointer rounded transition-all leading-tight ${
                chartSource === "LOCAL"
                  ? isDark ? "bg-white text-black font-extrabold" : "bg-black text-white font-extrabold"
                  : "text-zinc-400 hover:text-white font-bold"
              }`}
            >
              Sandbox Terminal
            </button>
            <button
              onClick={() => setChartSource("TRADINGVIEW")}
              className={`px-3 py-1 cursor-pointer rounded transition-all leading-tight ${
                chartSource === "TRADINGVIEW"
                  ? "bg-amber-500 text-black font-extrabold"
                  : "text-amber-500 hover:text-amber-400 font-bold"
              }`}
            >
              TradingView Live
            </button>
          </div>

          {chartSource === "LOCAL" && (
            <>
              {/* Zoom and Pan shortcuts */}
              <div className={`flex items-center gap-1 border p-1 ${isDark ? "border-neutral-800" : "border-neutral-900"}`}>
                <button
                  onClick={() => handlePan(-5)}
                  className={`p-1.5 hover:bg-neutral-500/20`}
                  title="Pan Left"
                >
                  <MoveLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleZoom(0.8)}
                  disabled={visibleCount <= 15}
                  className={`p-1.5 hover:bg-neutral-500/20 disabled:opacity-30`}
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleZoom(1.2)}
                  disabled={visibleCount >= dataLength}
                  className={`p-1.5 hover:bg-neutral-500/20 disabled:opacity-30`}
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handlePan(5)}
                  className={`p-1.5 hover:bg-neutral-500/20`}
                  title="Pan Right"
                >
                  <MoveRight className="w-4 h-4" />
                </button>
              </div>

              {/* Chart type selector */}
              <div className={`flex border p-1 font-mono text-[10px] font-black uppercase ${isDark ? "border-neutral-800" : "border-neutral-900"}`}>
                <button
                  onClick={() => setChartType("CANDLE")}
                  className={`px-3 py-1 cursor-pointer transition-colors ${
                    chartType === "CANDLE"
                      ? isDark ? "bg-white text-black" : "bg-black text-white"
                      : "text-gray-500 hover:text-current"
                  }`}
                  title="Traditional Japanese Candlestick Chart"
                >
                  Candles
                </button>
                <button
                  onClick={() => setChartType("LINE")}
                  className={`px-3 py-1 cursor-pointer transition-colors ${
                    chartType === "LINE"
                      ? isDark ? "bg-white text-black" : "bg-black text-white"
                      : "text-gray-500 hover:text-current"
                  }`}
                  title="Modern Glowing Line & Area Chart"
                >
                  Glow Line
                </button>
              </div>

              {/* Indicator togglers */}
              <button
                onClick={() => setShowEma(!showEma)}
                className={`flex items-center gap-1.5 px-3 py-2 font-black uppercase text-[10px] tracking-wider transition-colors border ${
                  showEma
                    ? isDark ? "bg-white text-black border-white" : "bg-black text-white border-black"
                    : isDark ? "bg-transparent text-gray-400 border-neutral-800 hover:text-white" : "bg-transparent text-gray-500 border-neutral-300 hover:text-black"
                }`}
              >
                {showEma ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                EMA Overlays
              </button>

              <div className={`flex border p-1 font-mono text-[10px] font-black uppercase ${isDark ? "border-neutral-800" : "border-neutral-900"}`}>
                <button
                  onClick={() => setIndicatorPanel("RSI")}
                  className={`px-3 py-1 transition-colors ${
                    indicatorPanel === "RSI"
                      ? isDark ? "bg-neutral-900 text-white" : "bg-neutral-100 text-black"
                      : "text-gray-500 hover:text-current"
                  }`}
                >
                  RSI (14)
                </button>
                <button
                  onClick={() => setIndicatorPanel("MACD")}
                  className={`px-3 py-1 transition-colors ${
                    indicatorPanel === "MACD"
                      ? isDark ? "bg-neutral-900 text-white" : "bg-neutral-100 text-black"
                      : "text-gray-500 hover:text-current"
                  }`}
                >
                  MACD
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Live Readout Values Panel (B&W Minimal pairing) */}
      {chartSource === "LOCAL" && selectedReadout && (
        <div className={`grid grid-cols-2 sm:grid-cols-5 gap-4 p-4 mb-5 font-mono text-xs border ${
          isDark ? "bg-neutral-900/50 border-neutral-850" : "bg-neutral-50 border-neutral-300"
        }`}>
          <div>
            <span className="opacity-50 block text-[10px]">TIME</span>
            <span className="font-medium">
              {new Date(selectedReadout.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </span>
          </div>
          <div>
            <span className="opacity-50 block text-[10px]">OPEN</span>
            <span className="font-semibold text-neutral-500">{formatPrice(selectedReadout.open)}</span>
          </div>
          <div>
            <span className="opacity-50 block text-[10px]">HIGH</span>
            <span className="font-semibold text-neutral-500">{formatPrice(selectedReadout.high)}</span>
          </div>
          <div>
            <span className="opacity-50 block text-[10px]">LOW</span>
            <span className="font-semibold text-neutral-500">{formatPrice(selectedReadout.low)}</span>
          </div>
          <div>
            <span className="opacity-50 block text-[10px]">CLOSE</span>
            <span className={`font-bold ${selectedReadout.close >= selectedReadout.open ? "text-emerald-500" : "text-rose-500"}`}>
              {formatPrice(selectedReadout.close)}
            </span>
          </div>
        </div>
      )}

      {chartSource === "TRADINGVIEW" ? (
        <div className="w-full relative rounded-xl overflow-hidden border border-[#27343a] bg-[#0c1012] block shadow-inner">
          <iframe
            title="TradingView Real-time Terminal Chart Widget"
            src={`https://s.tradingview.com/widgetembed/?symbol=${encodeURIComponent(getTradingViewSymbol(selectedAsset))}&interval=${getTradingViewInterval(selectedTimeframe)}&theme=${isDark ? "dark" : "light"}&style=1&timezone=Asia/Kolkata&studies=%5B%5D&locale=en&hidesidetoolbar=0&symboledit=1&saveimage=1&calendar=1`}
            style={{ width: "100%", height: "460px", border: "none" }}
            referrerPolicy="no-referrer"
            allowFullScreen
          />
        </div>
      ) : (
        /* SVG Container holding interactive renders */
        <div className="relative w-full overflow-x-auto select-none">
        <div style={{ minWidth: "800px" }}>
          {/* Main Candlestick Draw Area */}
          <svg
            width={svgWidth}
            height={mainSvgHeight}
            className={`overflow-visible border-b ${
              isDragging ? "cursor-grabbing" : "cursor-crosshair"
            } ${isDark ? "border-[#222]" : "border-[#eee]"}`}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
          >
            {/* Definitions for Glow Gradients */}
            <defs>
              <linearGradient id="glow-gradient-bullish" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="glow-gradient-bearish" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
              </linearGradient>
              <filter id="neon-glow-bear">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Horizontal Grid lines */}
            {[0.25, 0.5, 0.75].map((ratio, i) => {
              const currentPriceTick = minPrice + (maxPrice - minPrice) * ratio;
              return (
                <g key={`grid-y-${i}`}>
                  <line
                    x1={0}
                    y1={getY(currentPriceTick)}
                    x2={chartWidth}
                    y2={getY(currentPriceTick)}
                    stroke={isDark ? "rgba(255,255,255,0.05)" : "#eee"}
                    strokeDasharray="4,4"
                  />
                  <text
                    x={chartWidth + 6}
                    y={getY(currentPriceTick) + 4}
                    className="font-mono text-[9px] fill-gray-400"
                  >
                    {formatPrice(currentPriceTick)}
                  </text>
                </g>
              );
            })}

            {/* Render Glow Line Chart Type */}
            {chartType === "LINE" && visibleCandles.length > 0 && (
              <g>
                {/* Area Gradient Undercoat */}
                <path
                  d={areaPoints}
                  fill={visibleCandles[visibleCandles.length - 1].close >= visibleCandles[0].open ? "url(#glow-gradient-bullish)" : "url(#glow-gradient-bearish)"}
                  className="transition-all duration-500"
                />
                
                {/* Glowing Core Trendline */}
                <polyline
                  fill="none"
                  stroke={visibleCandles[visibleCandles.length - 1].close >= visibleCandles[0].open ? "#10b981" : "#f43f5e"}
                  strokeWidth={2.5}
                  points={linePoints}
                  className="transition-all duration-505"
                  style={{
                    filter: isDark ? "drop-shadow(0 0 6px rgba(16, 185, 129, 0.8))" : "none"
                  }}
                />

                {/* Pulsing End-Point Tracker Dot */}
                {(() => {
                  const lastIdx = visibleCandles.length - 1;
                  const endX = getX(lastIdx);
                  const endY = getY(visibleCandles[lastIdx].close);
                  const isUp = visibleCandles[lastIdx].close >= visibleCandles[0].open;
                  const activeColor = isUp ? "#10b981" : "#f43f5e";
                  
                  return (
                    <g>
                      <circle
                        cx={endX}
                        cy={endY}
                        r={8}
                        fill={activeColor}
                        opacity={0.3}
                        className="animate-ping"
                      />
                      <circle
                        cx={endX}
                        cy={endY}
                        r={4}
                        fill={activeColor}
                        stroke="#fff"
                        strokeWidth={1.5}
                        style={{
                          filter: "drop-shadow(0px 0px 8px currentColor)"
                        }}
                      />
                    </g>
                  );
                })()}
              </g>
            )}

            {/* Render Candlesticks */}
            {chartType === "CANDLE" && visibleCandles.map((candle, idx) => {
              const x = getX(idx);
              const candleWidth = Math.max(2, (chartWidth / visibleCount) * 0.65);
              
              const isProfit = candle.close >= candle.open;
              const yOpen = getY(candle.open);
              const yClose = getY(candle.close);
              const yHigh = getY(candle.high);
              const yLow = getY(candle.low);

              const bodyTop = Math.min(yOpen, yClose);
              const bodyHeight = Math.max(1, Math.abs(yClose - yOpen));

              // Japanese candle color style
              const bodyFill = isProfit ? "#10b981" : "#f43f5e";
              const wickColor = isProfit ? "#10b981" : "#f43f5e";

              return (
                <g 
                  key={`candle-${idx}`} 
                  className="transition-all duration-300 hover:opacity-80"
                  style={{
                    filter: isDark 
                      ? isProfit 
                        ? "drop-shadow(0px 0px 3px rgba(16, 185, 129, 0.4))" 
                        : "drop-shadow(0px 0px 3px rgba(244, 63, 94, 0.4))"
                      : "none"
                  }}
                >
                  {/* Candle Wick line */}
                  <line
                    x1={x}
                    y1={yHigh}
                    x2={x}
                    y2={yLow}
                    stroke={wickColor}
                    strokeWidth={1.5}
                  />
                  {/* Candle Real Body */}
                  <rect
                    x={x - candleWidth / 2}
                    y={bodyTop}
                    width={candleWidth}
                    height={bodyHeight}
                    fill={bodyFill}
                    stroke={wickColor}
                    strokeWidth={1}
                  />
                </g>
              );
            })}

            {/* EMA Line Plots overlays */}
            {showEma && emaShortPoints && (
              <polyline
                fill="none"
                stroke={isDark ? "#38bdf8" : "#2563eb"} // cyan in dark, blue in light
                strokeWidth={2}
                points={emaShortPoints}
                className="opacity-90"
              />
            )}
            {showEma && emaLongPoints && (
              <polyline
                fill="none"
                stroke={isDark ? "#fb7185" : "#e11d48"} // rose highlight
                strokeWidth={2}
                points={emaLongPoints}
                className="opacity-90"
              />
            )}

            {/* Overlay buy/sell marker signals from past trades */}
            {visibleTrades.map((td, i) => {
              const matchIdx = candles.findIndex((c) => c.timestamp === td.timestamp);
              const tIdx = matchIdx - currentStartIndex;
              if (tIdx < 0 || tIdx >= visibleCount) return null;

              const x = getX(tIdx);
              const isBuy = td.type === "BUY";
              const y = isBuy ? getY(candles[matchIdx].low) + 18 : getY(candles[matchIdx].high) - 18;

              return (
                <g key={`trade-marker-${i}`}>
                  <polygon
                    points={
                      isBuy
                        ? `${x},${y - 4} ${x - 5},${y + 4} ${x + 5},${y + 4}`
                        : `${x},${y + 4} ${x - 5},${y - 4} ${x + 5},${y - 4}`
                    }
                    fill={isBuy ? "#10b981" : "#ef4444"}
                    stroke={isDark ? "#fff" : "#000"}
                    strokeWidth={0.7}
                  />
                  <text
                    x={x}
                    y={isBuy ? y + 13 : y - 10}
                    className="font-mono text-[8px] font-bold text-center"
                    textAnchor="middle"
                    fill={isDark ? "#fff" : "#000"}
                  >
                    {isBuy ? "BUY" : "SELL"}
                  </text>
                </g>
              );
            })}

            {/* Vertically hovering tracker crosshair line */}
            {mouseX !== null && mouseX > 0 && mouseX < chartWidth && (
              <line
                x1={mouseX}
                y1={0}
                x2={mouseX}
                y2={mainSvgHeight}
                stroke={isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)"}
                strokeDasharray="3,3"
              />
            )}

            {/* Live real-time horizontal price tracker line */}
            {candles.length > 0 && latestPrice >= minPrice && latestPrice <= maxPrice && (
              <g className="transition-all duration-300">
                <line
                  x1={0}
                  y1={getY(latestPrice)}
                  x2={chartWidth}
                  y2={getY(latestPrice)}
                  stroke={latestPrice >= latestPrevClose ? "rgba(16, 185, 129, 0.75)" : "rgba(244, 63, 94, 0.75)"}
                  strokeDasharray="3,3"
                  strokeWidth={1.5}
                />
                
                {/* Horizontal price tag label container in Right Axis */}
                <rect
                  x={chartWidth + 1}
                  y={getY(latestPrice) - 7}
                  width={rightAxisWidth - 2}
                  height={14}
                  fill={latestPrice >= latestPrevClose ? "#10b981" : "#f43f5e"}
                  rx={2}
                />
                <text
                  x={chartWidth + rightAxisWidth / 2}
                  y={getY(latestPrice) + 4}
                  className="font-mono text-[9px] font-black fill-white text-center leading-none"
                  textAnchor="middle"
                >
                  {formatPrice(latestPrice)}
                </text>
                
                {/* Pulsing beacon on the y-axis edge */}
                <circle
                  cx={chartWidth}
                  cy={getY(latestPrice)}
                  r={4}
                  fill={latestPrice >= latestPrevClose ? "#10b981" : "#f43f5e"}
                  className="animate-pulse"
                />
              </g>
            )}
          </svg>

          {/* Technical Sub-Indicator Panel Area */}
          <svg
            width={svgWidth}
            height={indicatorSvgHeight}
            className={`overflow-visible mt-2 ${
              isDragging ? "cursor-grabbing" : "cursor-crosshair"
            }`}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
          >
            {indicatorPanel === "RSI" ? (
              <>
                {/* Horizontal guide values at 30 and 70 limits */}
                <line
                  x1={0}
                  y1={getIndicatorY(70)}
                  x2={chartWidth}
                  y2={getIndicatorY(70)}
                  stroke="#ef4444"
                  strokeOpacity={0.3}
                  strokeDasharray="2,2"
                />
                <line
                  x1={0}
                  y1={getIndicatorY(30)}
                  x2={chartWidth}
                  y2={getIndicatorY(30)}
                  stroke="#10b981"
                  strokeOpacity={0.3}
                  strokeDasharray="2,2"
                />
                <text x={chartWidth + 6} y={getIndicatorY(70) + 3} className="font-mono text-[8px] fill-rose-400">
                  70 (OB)
                </text>
                <text x={chartWidth + 6} y={getIndicatorY(30) + 3} className="font-mono text-[8px] fill-emerald-400">
                  30 (OS)
                </text>

                {/* RSI curve */}
                {rsiPoints && (
                  <polyline
                    fill="none"
                    stroke={isDark ? "#fbbf24" : "#b45309"}
                    strokeWidth={1.5}
                    points={rsiPoints}
                  />
                )}
                
                {/* Visual title inside */}
                <text x={10} y={15} className="font-mono text-[9px] fill-gray-400 font-bold">RSI (14) — mean reversion oscillator</text>
              </>
            ) : (
              <>
                {/* Zero line */}
                <line
                  x1={0}
                  y1={getIndicatorY(0)}
                  x2={chartWidth}
                  y2={getIndicatorY(0)}
                  stroke={isDark ? "#444" : "#ccc"}
                  strokeDasharray="4,4"
                />

                {/* Draw MACD Histograms */}
                {visibleCandles.map((candle, idx) => {
                  const x = getX(idx);
                  const barW = Math.max(1, (chartWidth / visibleCount) * 0.4);
                  const hVal = candle.macdHist || 0;
                  const yZero = getIndicatorY(0);
                  const yVal = getIndicatorY(hVal);

                  const yTop = Math.min(yZero, yVal);
                  const height = Math.max(0.5, Math.abs(yVal - yZero));
                  const isPositive = hVal >= 0;

                  return (
                    <rect
                      key={`macd-hist-${idx}`}
                      x={x - barW / 2}
                      y={yTop}
                      width={barW}
                      height={height}
                      fill={isPositive ? "rgba(16, 185, 129, 0.45)" : "rgba(244, 63, 94, 0.45)"}
                      stroke={isPositive ? "#10b981" : "#f43f5e"}
                      strokeWidth={0.5}
                    />
                  );
                })}

                {/* MACD Signal Curves */}
                {macdPoints && (
                  <polyline
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth={1.2}
                    points={macdPoints}
                  />
                )}
                {macdSignalPoints && (
                  <polyline
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth={1.2}
                    points={macdSignalPoints}
                  />
                )}

                <text x={chartWidth + 6} y={getIndicatorY(0) + 3} className="font-mono text-[8px] fill-gray-400">
                  0.0
                </text>
                
                <text x={10} y={15} className="font-mono text-[9px] fill-gray-400 font-bold">
                  MACD (12, 26, 9)
                </text>
              </>
            )}

            {/* Hover Crosshair link indicator value */}
            {mouseX !== null && mouseX > 0 && mouseX < chartWidth && (
              <line
                x1={mouseX}
                y1={0}
                x2={mouseX}
                y2={indicatorSvgHeight}
                stroke={isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)"}
                strokeDasharray="3,3"
              />
            )}
          </svg>
          
          {/* Resume Live Tracking Overlay */}
          {startIndex !== null && (
            <button
              onClick={() => setStartIndex(null)}
              className={`absolute left-4 bottom-12 px-3 py-1.5 text-[10px] sm:text-xs font-mono font-black uppercase rounded-lg border flex items-center gap-1.5 cursor-pointer shadow-xl animate-pulse transition-all ${
                isDark 
                  ? "border-emerald-500/45 bg-[#0c1012] hover:bg-emerald-500/10 text-emerald-400"
                  : "border-emerald-600 bg-white hover:bg-emerald-50 text-emerald-600"
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              RECENTER / LIVE TRACKING
            </button>
          )}
        </div>
      </div>
      )}

      {chartSource === "LOCAL" && (
        <div className="flex gap-4 mt-3 text-[10px] font-mono text-gray-400 justify-end md:mr-16">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
            Bullish Wick
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-rose-500 inline-block"></span>
            Bearish Candle
          </div>
          {showEma && (
            <>
              <div className="flex items-center gap-1.5">
                <span className={`w-3 h-0.5 inline-block ${isDark ? "bg-[#38bdf8]" : "bg-[#2563eb]"}`}></span>
                EMA Short (12)
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`w-3 h-0.5 inline-block ${isDark ? "bg-[#fb7185]" : "bg-[#e11d48]"}`}></span>
                EMA Long (26)
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
