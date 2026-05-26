/**
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import { AssetClass, MarketCandle, TradePosition } from "./types";
import { SUPPORTED_ASSETS, generateHistoricData, calculateIndicators, getSimulatedNextCandle } from "./utils/marketDataGenerator";
import BrokerChart from "./components/BrokerChart";
import FOStrategyBuilder from "./components/FOStrategyBuilder";
import RLAgentPanel from "./components/RLAgentPanel";
import BrokerageGateway from "./components/BrokerageGateway";
import OpenPositions from "./components/OpenPositions";
import AccountLedger from "./components/AccountLedger";
import AIPriceAnalysis from "./components/AIPriceAnalysis";
import RealTimeAnalyticsEngine from "./components/RealTimeAnalyticsEngine";
import { AINewsGrounding } from "./components/AINewsGrounding";
import QuickPunchConsole from "./components/QuickPunchConsole";
import UICustomizer, { UIThemeConfig } from "./components/UICustomizer";
import { Moon, Sun, Monitor, Radio, Compass, Brain, Cpu, Sliders, Layout, RefreshCw, Layers, Wallet, Calendar, Settings, Coins, Bell, HelpCircle, Activity, Globe, Clock, ArrowUpRight, ArrowDownRight, TrendingUp, LogOut, LogIn, UserPlus, Lock, User, ChevronRight, Check, Phone } from "lucide-react";

export default function App() {
  // 1. Color theme selection state (Black and White Noir vs Light Paper)
  const [isDark, setIsDark] = useState(true);

  // 1.5. Live Platform Cosmetic Customization state
  const [uiTheme, setUiTheme] = useState<UIThemeConfig>({
    accentColor: "emerald",
    borderStyle: "double",
    gridOverlay: "blueprint",
    density: "standard"
  });
  const [showCustomizer, setShowCustomizer] = useState(false);

  const accentColorsMap = {
    amber: { hex: "#f5a623", badgeClass: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
    emerald: { hex: "#34d399", badgeClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    cyan: { hex: "#38bdf8", badgeClass: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" },
    violet: { hex: "#a78bfa", badgeClass: "bg-violet-500/10 text-violet-400 border-violet-500/20" },
    rose: { hex: "#fb7185", badgeClass: "bg-rose-500/10 text-rose-400 border-rose-500/20" },
    slate: { hex: "#94a3b8", badgeClass: "bg-slate-500/10 text-slate-400 border-slate-500/20" }
  };

  const getBorderClass = (style: "double" | "minimal" | "rounded") => {
    if (style === "double") return "border-double border-[6px]";
    if (style === "minimal") return "border-[1px] rounded-none";
    return "border-2 rounded-2xl shadow-md";
  };

  // 2. Active view subsector selection Tab
  const [activeTab, setActiveTab] = useState<"trading" | "rl-agent" | "options">("trading");

  // --- AUTHENTICATION STATE ENGINE ---
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem("aitradex_authenticated");
    return saved === null ? true : saved === "true";
  });

  const [currentUser, setCurrentUser] = useState<any>(() => {
    const saved = localStorage.getItem("aitradex_current_user");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore fallback
      }
    }
    return {
      name: "Ashish Rajput",
      initials: "AR",
      id: "FKX413",
      role: "RETAIL TRADER",
      meta: "STANDARD",
      balance: 250000.00
    };
  });

  // Interactive state variables for holding credentials and inputs
  const [loginMode, setLoginMode] = useState<"signin" | "register" | "phone">("signin");
  const [inputUsername, setInputUsername] = useState("Ashish Rajput");
  const [inputPassword, setInputPassword] = useState("••••••••");
  const [showPassword, setShowPassword] = useState(false);
  const [inputRole, setInputRole] = useState("RETAIL TRADER");
  const [inputRollNo, setInputRollNo] = useState("FKX413");
  const [inputMeta, setInputMeta] = useState("STANDARD");
  const [inputBalance, setInputBalance] = useState("250000");
  const [loginSuccessMsg, setLoginSuccessMsg] = useState("");
  const [loginError, setLoginError] = useState("");
  const [depositAmount, setDepositAmount] = useState<number>(50000);

  // Phone Login State Variables
  const [inputPhone, setInputPhone] = useState("");
  const [inputOtp, setInputOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [otpStatus, setOtpStatus] = useState("");
  const [phoneUserName, setPhoneUserName] = useState("");

  // Watchlist category tab filtering & search text
  const [watchlistTab, setWatchlistTab] = useState<"nifty50" | "crypto" | "forex_futures" | "all">("nifty50");
  const [watchlistSearch, setWatchlistSearch] = useState("");

  // Persistent session orders bookkeeping
  const [orders, setOrders] = useState<any[]>(() => {
    const saved = localStorage.getItem("aitradex_orders_list");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: "NEO-ORD-824109",
        asset: "RELIANCE",
        type: "BUY",
        qty: 50,
        price: 2840.5,
        orderStyle: "LIMIT",
        status: "EXECUTED",
        timestamp: new Date(Date.now() - 36 * 60000).toISOString()
      },
      {
        id: "NEO-ORD-204192",
        asset: "TCS",
        type: "SELL",
        qty: 25,
        price: 3815.0,
        orderStyle: "MARKET",
        status: "EXECUTED",
        timestamp: new Date(Date.now() - 120 * 60000).toISOString()
      },
      {
        id: "NEO-ORD-115049",
        asset: "BTC-USD",
        type: "BUY",
        qty: 0.05,
        price: 64250.0,
        orderStyle: "MARKET",
        status: "EXECUTED",
        timestamp: new Date(Date.now() - 300 * 60000).toISOString()
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem("aitradex_orders_list", JSON.stringify(orders));
  }, [orders]);

  const handleSendSimulatedOtp = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputPhone || inputPhone.trim().length < 8) {
      setLoginError("Please enter a valid phone number.");
      return;
    }
    setOtpSent(true);
    setOtpStatus("Simulated OTP sent to " + inputPhone.trim() + "! Secret code: 7249");
    setLoginError("");
    setOtpCountdown(30);
  };

  useEffect(() => {
    if (otpCountdown > 0) {
      const timer = setTimeout(() => setOtpCountdown(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [otpCountdown]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    if (loginMode === "phone") {
      if (!inputPhone.trim() || inputPhone.trim().length < 8) {
        setLoginError("Please enter a valid mobile phone number.");
        return;
      }
      if (!inputOtp.trim()) {
        setLoginError("Verification security OTP is required.");
        return;
      }
      if (inputOtp.trim() !== "7249") {
        setLoginError("Incorrect code setup. Hint: Enter 7249");
        return;
      }

      setLoginSuccessMsg("PHONE SIGN IN VERIFIED... SECURING DEVICE PROTOCOLS");
      setTimeout(() => {
        const pNum = inputPhone.trim();
        const masked = pNum.length > 7 
          ? pNum.slice(0, 4) + "****" + pNum.slice(-3) 
          : pNum;
        
        const finalName = phoneUserName.trim() || `Phone Trader (${masked})`;
        const finalInitials = finalName
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 3) || "PT";

        const sessionUser = {
          name: finalName,
          initials: finalInitials,
          id: "PH-" + pNum.replace(/\s+/g, "").slice(-4),
          role: "PHONE TRADER",
          meta: "MOBILE_AUTHENTICATED",
          balance: 250000.00,
          phone: pNum
        };

        setCurrentUser(sessionUser);
        setIsAuthenticated(true);
        setLoginSuccessMsg("");
        localStorage.setItem("aitradex_current_user", JSON.stringify(sessionUser));
        localStorage.setItem("aitradex_authenticated", "true");
      }, 1000);
      return;
    }

    if (!inputUsername.trim()) {
      setLoginError("Please enter a valid credential username.");
      return;
    }
    if (loginMode === "signin" && !inputPassword) {
      setLoginError("Credentials security password is required.");
      return;
    }
    if (loginMode === "register") {
      if (!inputRollNo.trim()) {
        setLoginError("Please assign an Identity Roll ID.");
        return;
      }
      const initialBal = parseFloat(inputBalance) || 10000;
      if (initialBal <= 0) {
        setLoginError("Margin balance bank size must be larger than 0.");
        return;
      }
    }

    setLoginSuccessMsg("API HARDSHAKE ESTABLISHED... ACCESS CONTEXT GRANTED");
    setTimeout(() => {
      const uName = inputUsername.trim();
      const initials = uName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 3) || "AR";
      
      const sessionUser = {
        name: uName,
        initials,
        id: loginMode === "register" ? inputRollNo.trim() : "FKX413",
        role: loginMode === "register" ? inputRole.toUpperCase() : "RETAIL TRADER",
        meta: loginMode === "register" ? inputMeta.toUpperCase() : "STANDARD",
        balance: loginMode === "register" ? parseFloat(inputBalance) || 250000 : 250000
      };

      setCurrentUser(sessionUser);
      setIsAuthenticated(true);
      setLoginSuccessMsg("");
      localStorage.setItem("aitradex_current_user", JSON.stringify(sessionUser));
      localStorage.setItem("aitradex_authenticated", "true");
    }, 1000);
  };

  const handleQuickDemoSession = (demo: { name: string, role: string, id: string, meta: string, balance: number, initials: string }) => {
    setLoginError("");
    setLoginSuccessMsg(`ESTABLISHING COGNITIVE TUNNEL FOR ${demo.name.toUpperCase()}...`);
    setTimeout(() => {
      setCurrentUser(demo);
      setIsAuthenticated(true);
      setLoginSuccessMsg("");
      localStorage.setItem("aitradex_current_user", JSON.stringify(demo));
      localStorage.setItem("aitradex_authenticated", "true");
    }, 800);
  };

  const handleLogoutClear = () => {
    setIsAuthenticated(false);
    localStorage.setItem("aitradex_authenticated", "false");
    setInputPhone("");
    setInputOtp("");
    setOtpSent(false);
    setOtpStatus("");
    setPhoneUserName("");
    setOtpCountdown(0);
  };

  // 2.2. Persistent Sidebar navigation selection state
  const [currentSidebarItem, setCurrentSidebarItem] = useState<"watchlist" | "order" | "portfolio" | "account">("watchlist");
  const [accountSubTab, setAccountSubTab] = useState<"credentials" | "ledger">("credentials");

  // 2.4. Position Size Calculator interactive state variables
  const [calcOpening, setCalcOpening] = useState("");
  const [calcStopLoss, setCalcStopLoss] = useState("");
  const [calcBalance, setCalcBalance] = useState("100000");
  const [calcRisk, setCalcRisk] = useState("2");

  // 3. Asset states
  const [selectedAssetTicker, setSelectedAssetTicker] = useState("RELIANCE");
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>("5M");
  const [isLiveMarketData, setIsLiveMarketData] = useState(true);
  const [isFeedLoading, setIsFeedLoading] = useState(false);

  const activeAsset = useMemo(() => {
    return SUPPORTED_ASSETS.find((a) => a.ticker === selectedAssetTicker) || SUPPORTED_ASSETS[0];
  }, [selectedAssetTicker]);

  // Master historical candles array
  const [candles, setCandles] = useState<MarketCandle[]>([]);

  // Dynamically synchronize Position Size Calculator inputs when ticker or price changes
  useEffect(() => {
    if (candles.length > 0) {
      const closing = candles[candles.length - 1].close;
      setCalcOpening((Math.round(closing * 100) / 100).toString());
      setCalcStopLoss((Math.round(closing * 0.98 * 100) / 100).toString());
    }
  }, [selectedAssetTicker]);
  
  // Trades list to draw markers on the main chart
  const [plottedTrades, setPlottedTrades] = useState<any[]>([]);

  // Initialize historical candles for the selected asset (Simulated vs Real Live Binance candle arrays for crypto)
  useEffect(() => {
    let active = true;
    
    const loadData = async () => {
      let binanceInterval = "5m";
      let sampleSize = 120;
      let intervalMinutes = 5;

      if (selectedTimeframe === "5M") {
        binanceInterval = "5m";
        sampleSize = 120;
        intervalMinutes = 5;
      } else if (selectedTimeframe === "1H") {
        binanceInterval = "1h";
        sampleSize = 120;
        intervalMinutes = 60;
      } else if (selectedTimeframe === "1D") {
        binanceInterval = "1d";
        sampleSize = 180;
        intervalMinutes = 1440;
      } else if (selectedTimeframe === "1Y") {
        binanceInterval = "1d";
        sampleSize = 365;
        intervalMinutes = 1440;
      }

      if (isLiveMarketData && (selectedAssetTicker === "BTC-USD" || selectedAssetTicker === "ETH-USD")) {
        setIsFeedLoading(true);
        const binanceSymbol = selectedAssetTicker === "BTC-USD" ? "BTCUSDT" : "ETHUSDT";
        try {
          const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${binanceSymbol}&interval=${binanceInterval}&limit=${sampleSize}`);
          if (!res.ok) throw new Error("Binance API error response");
          const rawData = await res.json();
          if (active) {
            const mapped: MarketCandle[] = rawData.map((item: any) => ({
              timestamp: new Date(item[0]).toISOString(),
              open: parseFloat(item[1]),
              high: parseFloat(item[2]),
              low: parseFloat(item[3]),
              close: parseFloat(item[4]),
              volume: parseFloat(item[5])
            }));
            setCandles(calculateIndicators(mapped));
            setPlottedTrades([]); // reset chart markers
          }
        } catch (err) {
          console.warn("Failed fetching live Binance candles, using simulation failover:", err);
          if (active) {
            const historical = generateHistoricData(selectedAssetTicker, sampleSize, 0, intervalMinutes);
            setCandles(historical);
            setPlottedTrades([]);
          }
        } finally {
          if (active) setIsFeedLoading(false);
        }
      } else {
        const historical = generateHistoricData(selectedAssetTicker, sampleSize, 0, intervalMinutes);
        setCandles(historical);
        setPlottedTrades([]); // reset chart markers
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, [selectedAssetTicker, isLiveMarketData, selectedTimeframe]);

  // 4. Live Tick Price Ticker Simulation & API Live Polling
  // Slowly fluctuates the last candle's Close price and updates associated indicators in real-time!
  useEffect(() => {
    let binanceInterval = "5m";
    if (selectedTimeframe === "1H") binanceInterval = "1h";
    else if (selectedTimeframe === "1D" || selectedTimeframe === "1Y") binanceInterval = "1d";

    const interval = setInterval(async () => {
      if (isLiveMarketData && (selectedAssetTicker === "BTC-USD" || selectedAssetTicker === "ETH-USD")) {
        const binanceSymbol = selectedAssetTicker === "BTC-USD" ? "BTCUSDT" : "ETHUSDT";
        try {
          const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${binanceSymbol}&interval=${binanceInterval}&limit=1`);
          if (!res.ok) return;
          const miniData = await res.json();
          if (miniData && miniData[0]) {
            const candleNode = miniData[0];
            const liveCandle: MarketCandle = {
              timestamp: new Date(candleNode[0]).toISOString(),
              open: parseFloat(candleNode[1]),
              high: parseFloat(candleNode[2]),
              low: parseFloat(candleNode[3]),
              close: parseFloat(candleNode[4]),
              volume: parseFloat(candleNode[5])
            };

            setCandles((prevCandles) => {
              if (prevCandles.length === 0) return prevCandles;
              const list = [...prevCandles];
              const lastIdx = list.length - 1;
              const currentLastCandle = list[lastIdx];

              if (new Date(liveCandle.timestamp).getTime() >= new Date(currentLastCandle.timestamp).getTime()) {
                if (new Date(liveCandle.timestamp).getTime() > new Date(currentLastCandle.timestamp).getTime()) {
                  // Push a brand new interval candle
                  list.push(liveCandle);
                  if (list.length > 150) {
                    list.shift();
                  }
                } else {
                  // Update existing last/current active candle
                  list[lastIdx] = {
                    ...currentLastCandle,
                    ...liveCandle
                  };
                }
              }
              return calculateIndicators(list);
            });
          }
        } catch (e) {
          console.warn("Error polling Binance live candlestick quote:", e);
        }
      } else {
        // Standard interactive simulation tick moving
        setCandles((prevCandles) => {
          if (prevCandles.length === 0) return prevCandles;
          
          const list = [...prevCandles];
          const lastIndex = list.length - 1;
          const currentCandle = list[lastIndex];

          const tickMoveRatio = (Math.random() - 0.495) * 0.0016; // slight positive leverage drift
          const updatedClose = currentCandle.close * (1 + tickMoveRatio);
          
          const updatedHigh = Math.max(currentCandle.high, updatedClose);
          const updatedLow = Math.min(currentCandle.low, updatedClose);

          list[lastIndex] = {
            ...currentCandle,
            close: Math.round(updatedClose * 100) / 100,
            high: Math.round(updatedHigh * 100) / 100,
            low: Math.round(updatedLow * 100) / 100
          };

          // Append new candle (approx every ~20 ticks)
          if (Math.random() > 0.95) {
            const nextNewCandle = getSimulatedNextCandle(selectedAssetTicker, list[lastIndex], list.length);
            list.push(nextNewCandle);
            if (list.length > 150) {
              list.shift();
            }
          }

          return calculateIndicators(list);
        });
      }
    }, 1200); // Polling update interval (faster for dynamic real-time live charting)

    return () => clearInterval(interval);
  }, [selectedAssetTicker, isLiveMarketData, selectedTimeframe]);

  // Latest closing tick price shortcut
  const latestPriceValue = useMemo(() => {
    if (candles.length === 0) return activeAsset.basePrice;
    return candles[candles.length - 1].close;
  }, [candles, activeAsset]);

  const [latestPunchedTrade, setLatestPunchedTrade] = useState<any>(null);
  const [activePositions, setActivePositions] = useState<TradePosition[]>([]);

  const handleSquareOffGlobal = async (posId: string) => {
    const target = activePositions.find((p) => p.id === posId);
    if (!target) return;

    const oppositeSide = target.type === "BUY" ? "SELL" : "BUY";
    try {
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

      await fetch("/api/trades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: target.asset,
          side: target.type,
          qty: target.qty,
          entry_price: target.entryPrice,
          exit_price: target.currentPrice,
          pnl: target.pnl
        })
      });

      setActivePositions((prev) => prev.filter((p) => p.id !== posId));
    } catch (err) {
      console.error("Failed to square off trade:", err);
      setActivePositions((prev) => prev.filter((p) => p.id !== posId));
    }
  };

  // Handle backtester or gateway adding execute signals to highlight on main chart wicks
  const handlePlaceTradeMarker = (trade: any) => {
    // Save to sync active positions down to BrokerageGateway instantly!
    setLatestPunchedTrade({ ...trade });

    setPlottedTrades((prev) => [
      ...prev,
      {
        timestamp: trade.timestamp,
        type: trade.type
      }
    ]);

    // Append to orders list dynamically upon execution
    setOrders((prev) => {
      if (prev.some((o) => o.id === trade.id)) return prev;
      return [
        {
          id: trade.id || "NEO-ORD-" + Math.floor(100000 + Math.random() * 900000),
          asset: trade.asset || selectedAssetTicker,
          type: trade.type || "BUY",
          qty: trade.qty || 10,
          price: trade.entryPrice || latestPriceValue,
          orderStyle: trade.orderStyle || "MARKET",
          status: "EXECUTED",
          timestamp: trade.timestamp || new Date().toISOString()
        },
        ...prev
      ];
    });
  };

  const handlePositionsUpdate = (positions: TradePosition[]) => {
    // If we want to link positions to plotted trade points:
    positions.forEach((pos) => {
      const alreadyExists = plottedTrades.some((p) => p.timestamp === pos.timestamp);
      if (!alreadyExists) {
        setPlottedTrades((prev) => [...prev, { timestamp: pos.timestamp, type: pos.type }]);
      }
    });
  };

  // Callback to populate multiple backtest trades on chart
  const handleLoadMultipleMarkers = (tradesList: any[]) => {
    setPlottedTrades(tradesList);
  };

  const handleApplyVolatilityShock = (type: "SPIKE" | "CRASH" | "TURBULENCE") => {
    setCandles((prevCandles) => {
      if (prevCandles.length === 0) return prevCandles;
      
      const list = [...prevCandles];
      const lastIndex = list.length - 1;
      const last = { ...list[lastIndex] };
      
      const pct = type === "SPIKE" ? 0.045 : type === "CRASH" ? -0.052 : 0.022;
      const targetClose = last.close * (1 + pct);
      const targetHigh = type === "SPIKE" ? targetClose * 1.008 : Math.max(last.high, targetClose);
      const targetLow = type === "CRASH" ? targetClose * 0.992 : Math.min(last.low, targetClose);
      
      const targetVol = last.volume * (type === "TURBULENCE" ? 3.0 : 5.5);

      list[lastIndex] = {
        ...last,
        close: Math.round(targetClose * 100) / 100,
        high: Math.round(targetHigh * 100) / 100,
        low: Math.round(targetLow * 100) / 100,
        volume: Math.round(targetVol)
      };

      if (type !== "TURBULENCE") {
        const nextTime = new Date(new Date(last.timestamp).getTime() + 5 * 60 * 1000);
        list.push({
          timestamp: nextTime.toISOString(),
          open: list[lastIndex].close,
          high: Math.round(list[lastIndex].close * (type === "SPIKE" ? 1.012 : 0.998) * 100) / 100,
          low: Math.round(list[lastIndex].close * (type === "SPIKE" ? 0.998 : 0.985) * 100) / 100,
          close: Math.round(list[lastIndex].close * (type === "SPIKE" ? 1.005 : 0.989) * 100) / 100,
          volume: Math.round(targetVol * 0.7)
        });
        
        if (list.length > 150) {
          list.shift();
        }
      }

      return calculateIndicators(list);
    });
  };

  // Session price change statistics
  const sessionStats = useMemo(() => {
    if (candles.length === 0) return { change: 0, changePct: 0, isBullish: true };
    const firstCandle = candles[0];
    const lastPrice = candles[candles.length - 1].close;
    const diff = lastPrice - firstCandle.open;
    const pct = (diff / firstCandle.open) * 100;
    return {
      change: Math.round(diff * 100) / 100,
      changePct: Math.round(pct * 100) / 100,
      isBullish: diff >= 0
    };
  }, [candles]);

  // Derived interactive computations for our high-precision size calculator widget
  const calculatorResults = useMemo(() => {
    const s_open = parseFloat(calcOpening) || latestPriceValue || 1;
    const s_sl = parseFloat(calcStopLoss) || (latestPriceValue * 0.98) || 1;
    const s_bal = parseFloat(calcBalance) || 100000;
    const s_risk = parseFloat(calcRisk) || 2;

    const amountAtRisk = s_bal * (s_risk / 100);
    const slDistance = Math.abs(s_open - s_sl);
    const unitsOfDeal = slDistance > 0 ? Math.round(amountAtRisk / slDistance) : 0;

    return {
      units: unitsOfDeal,
      amountAtRisk
    };
  }, [calcOpening, calcStopLoss, calcBalance, calcRisk, latestPriceValue]);

  const gridStyles = {
    off: {},
    blueprint: isDark 
      ? { backgroundImage: "radial-gradient(#1c1c1c 1px, transparent 0), linear-gradient(to right, rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.015) 1px, transparent 1px)", backgroundSize: "100px 100px, 20px 20px, 20px 20px" }
      : { backgroundImage: "radial-gradient(#ddd 1px, transparent 0), linear-gradient(to right, rgba(0,0,0,0.02) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.02) 1px, transparent 1px)", backgroundSize: "100px 100px, 20px 20px, 20px 20px" },
    dots: isDark
      ? { backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "20px 20px" }
      : { backgroundImage: "radial-gradient(rgba(0,0,0,0.05) 1px, transparent 1px)", backgroundSize: "20px 20px" },
    scanlines: {
      backgroundImage: "linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.12) 50%)",
      backgroundSize: "100% 4px"
    }
  };

  return (
    <div 
      className={`min-h-screen transition-all duration-300 font-sans relative flex flex-col ${
        isDark 
          ? "bg-[#0b0e10] text-[#cfd9df]" 
          : "bg-[#fafafa] text-[#0c0c0c]"
      }`}
      style={{
        "--color-accent": accentColorsMap[uiTheme.accentColor].hex,
        "--color-accent-dim": `${accentColorsMap[uiTheme.accentColor].hex}20`
      } as React.CSSProperties}
    >
      {/* Dynamic Grid / CAD Blueprint Overlay Background */}
      {uiTheme.gridOverlay !== "off" && (
        <div 
          className="absolute inset-0 pointer-events-none opacity-45 z-0" 
          style={gridStyles[uiTheme.gridOverlay]}
        ></div>
      )}

      {/* Dynamic Security access gating block */}
      {!isAuthenticated ? (
        <div className="flex-1 flex items-center justify-center p-4 sm:p-8 relative z-10 select-none">
          <div className={`w-full max-w-4xl p-1 bg-gradient-to-tr from-[#1b262c] via-[#24343d] to-[#121a1e] rounded-[24px] overflow-hidden shadow-2xl relative border ${getBorderClass("double")}`} style={{ animation: "fade-in 0.6s cubic-bezier(0.16, 1, 0.3, 1)" }}>
            
            {/* Ambient Background Glow Decors */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-accent)] opacity-5 blur-[120px] rounded-full pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500 opacity-5 blur-[120px] rounded-full pointer-events-none"></div>

            <div className="grid grid-cols-1 md:grid-cols-12 rounded-[18px] overflow-hidden bg-[#0c1012]">
              
              {/* Left Side: Cognitive Gate Header banner */}
              <div className="md:col-span-5 p-8 flex flex-col justify-between bg-gradient-to-b from-[#0e1417] to-[#040607] border-b md:border-b-0 md:border-r border-[#182328]">
                <div className="flex flex-col gap-6">
                  {/* Brand logo */}
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded-full bg-[var(--color-accent)] animate-pulse" style={{ boxShadow: "0 0 10px var(--color-accent)" }}></div>
                    <span className="text-xl font-black tracking-tighter uppercase font-sans text-white">AITRADEX<span style={{ color: "var(--color-accent)" }}>.AI</span></span>
                  </div>

                  <div className="space-y-3">
                    <h2 className="text-2xl font-black tracking-tight text-white leading-tight uppercase font-sans">QUANT DESK GATEWAY</h2>
                    <p className="text-xs text-[#8fa2aa] leading-relaxed">
                      Reinforcement learning terminal providing deep quantitative arbitrage, option hedging structures, and agent backtests.
                    </p>
                  </div>
                </div>

                <div className="space-y-4 mt-8">
                  {/* Heartbeat metadata list */}
                  <div className="space-y-2 p-3 rounded-xl bg-black/40 border border-[#1b2529]/60 font-mono text-[9px] text-zinc-400">
                    <div className="flex justify-between">
                      <span className="uppercase text-neutral-500">GATEWAY STATUS:</span>
                      <span className="text-emerald-400 font-extrabold flex items-center gap-1">● READY</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="uppercase text-neutral-500">ENGINE PROTOCOL:</span>
                      <span className="text-zinc-300">RL-ALPHA v1.8</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="uppercase text-neutral-500">AUTH CLOUD LAYER:</span>
                      <span className="text-zinc-400 font-bold">SECURE LOCAL</span>
                    </div>
                  </div>

                  <p className="text-[9.5px] text-[#718a93] font-mono leading-normal">
                    This desk operates under terminal workspace framework. All portfolios and trades are completely sandbox simulations.
                  </p>
                </div>
              </div>

              {/* Right Side: Interactive Forms controller */}
              <div className="md:col-span-7 p-8 flex flex-col justify-between relative">
                
                <div>
                  {/* Header sliding tabs for signin / register */}
                  <div className="flex items-center justify-between border-b border-[#1b2529] pb-4 mb-6">
                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                      <button
                        type="button"
                        onClick={() => { setLoginMode("signin"); setLoginError(""); }}
                        className={`text-xs font-mono font-black uppercase tracking-wider pb-2 relative cursor-pointer ${loginMode === "signin" ? "text-white" : "text-zinc-500 hover:text-zinc-300"}`}
                      >
                        Institutional Sign In
                        {loginMode === "signin" && (
                          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--color-accent)] animate-fade-in"></div>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => { setLoginMode("phone"); setLoginError(""); }}
                        className={`text-xs font-mono font-black uppercase tracking-wider pb-2 relative cursor-pointer ${loginMode === "phone" ? "text-white" : "text-zinc-500 hover:text-zinc-300"}`}
                      >
                        Phone Login
                        {loginMode === "phone" && (
                          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--color-accent)] animate-fade-in"></div>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => { setLoginMode("register"); setLoginError(""); }}
                        className={`text-xs font-mono font-black uppercase tracking-wider pb-2 relative cursor-pointer ${loginMode === "register" ? "text-white" : "text-zinc-500 hover:text-zinc-300"}`}
                      >
                        Create Sandbox Key
                        {loginMode === "register" && (
                          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--color-accent)] animate-fade-in"></div>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[9px] font-black uppercase hidden sm:flex">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      Sandbox
                    </div>
                  </div>

                  {loginMode === "signin" ? (
                    <div className="space-y-5 animate-fade-in">
                      <p className="text-xs text-zinc-400 font-mono">
                        Select a pre-configured sandbox trader portfolio context, or login dynamically with any password setup.
                      </p>

                      {/* QUICK DEMO SELECTOR CARDS */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {[
                          { name: "Ashish Rajput", initials: "AR", id: "FKX413", role: "RETAIL TRADER", meta: "STANDARD_PRO", balance: 250000.00, color: "from-indigo-500/10 to-indigo-500/2" },
                          { name: "Nishant Sharma", initials: "NS", id: "TQD882", role: "QUANT DEVELOPER", meta: "ALGO_SYS", balance: 500000.00, color: "from-emerald-500/10 to-emerald-500/2" },
                          { name: "Sophia Lin", initials: "SL", id: "SVP925", role: "PORTFOLIO MANAGER", meta: "HEDGE_POOL", balance: 2500000.00, color: "from-purple-500/10 to-purple-500/2" }
                        ].map((demo, idx) => {
                          const isSelected = inputUsername === demo.name;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setInputUsername(demo.name);
                                setInputPassword("••••••••");
                                setInputRole(demo.role);
                                setInputRollNo(demo.id);
                                setInputMeta(demo.meta);
                                setInputBalance(demo.balance.toString());
                              }}
                              className={`p-3 text-left rounded-xl bg-gradient-to-br ${demo.color} border transition cursor-pointer flex flex-col justify-between h-28 relative ${
                                isSelected ? "border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]" : "border-[#1d272b]/80 hover:border-zinc-700"
                              }`}
                            >
                              <div className="flex justify-between items-start w-full">
                                <span className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center font-mono font-bold text-[10px] text-white">
                                  {demo.initials}
                                </span>
                                {isSelected && (
                                  <span className="w-4 h-4 rounded-full bg-[var(--color-accent)] flex items-center justify-center text-black">
                                    <Check className="w-2.5 h-2.5 text-black font-black" />
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <span className="text-[8px] font-mono text-[#718a93] block uppercase tracking-wide truncate">{demo.role}</span>
                                <span className="text-white font-sans font-bold text-xs truncate block">{demo.name}</span>
                                <span className="text-[9px] font-mono text-emerald-400 font-bold block">₹{(demo.balance / 100000).toFixed(1)}L Capital</span>
                              </div>
                            </button>
                          )
                        })}
                      </div>

                      {/* TRADITIONAL FORM INPUTS */}
                      <form onSubmit={handleLoginSubmit} className="space-y-4 pt-2">
                        <div>
                          <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">Terminal Account Name</label>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-zinc-500"><User className="w-4 h-4" /></span>
                            <input
                              type="text"
                              value={inputUsername}
                              onChange={(e) => setInputUsername(e.target.value)}
                              placeholder="Ashish Rajput"
                              className="w-full pl-9 pr-3 py-2 border rounded-lg font-sans text-xs bg-[#141c20] text-white border-[#27343a] focus:outline-none focus:border-[var(--color-accent)]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">Cognitive Security Password</label>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-zinc-500"><Lock className="w-4 h-4" /></span>
                            <input
                              type={showPassword ? "text" : "password"}
                              value={inputPassword}
                              onChange={(e) => setInputPassword(e.target.value)}
                              placeholder="Password or sandbox key phrase"
                              className="w-full pl-9 pr-3 py-2 border rounded-lg font-mono text-xs bg-[#141c20] text-white border-[#27343a] focus:outline-none focus:border-[var(--color-accent)]"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-2.5 text-[9px] uppercase font-mono font-bold text-[#718a93] hover:text-white cursor-pointer"
                            >
                              {showPassword ? "Hide" : "Show"}
                            </button>
                          </div>
                        </div>

                        {loginError && (
                          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 font-mono text-[10px]">
                            {loginError}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={!!loginSuccessMsg}
                          className="w-full py-2.5 bg-gradient-to-r from-[var(--color-accent)] to-[#4cd992] text-black hover:brightness-110 font-black uppercase text-xs tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {loginSuccessMsg ? (
                            <RefreshCw className="w-4 h-4 animate-spin text-black" />
                          ) : (
                            <>
                              Initialize Gateway Session <ChevronRight className="w-4 h-4 text-black" />
                            </>
                          )}
                        </button>
                      </form>
                    </div>
                  ) : loginMode === "phone" ? (
                    <div className="space-y-5 animate-fade-in">
                      <p className="text-xs text-zinc-400 font-mono">
                        Verify your mobile phone connection to access live sandbox portfolios.
                      </p>

                      <form onSubmit={handleLoginSubmit} className="space-y-4 pt-2">
                        <div>
                          <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">Mobile Phone Number</label>
                          <div className="relative">
                            <span className="absolute left-3 top-[18px] text-zinc-500"><Phone className="w-4 h-4" /></span>
                            <div className="flex gap-2">
                              <input
                                type="tel"
                                value={inputPhone}
                                onChange={(e) => setInputPhone(e.target.value)}
                                placeholder="+91 98765 43210"
                                className="flex-1 pl-9 pr-3 py-2 border rounded-lg font-mono text-xs bg-[#141c20] text-white border-[#27343a] focus:outline-none focus:border-[var(--color-accent)]"
                              />
                              <button
                                type="button"
                                onClick={() => handleSendSimulatedOtp()}
                                disabled={otpCountdown > 0}
                                className="px-3 py-2 bg-neutral-800 border border-neutral-700 hover:brightness-110 text-white font-mono text-[10px] uppercase rounded-lg transition cursor-pointer disabled:opacity-40 whitespace-nowrap min-w-[110px]"
                              >
                                {otpCountdown > 0 ? `${otpCountdown}s` : "Send OTP"}
                              </button>
                            </div>
                          </div>
                        </div>

                        {otpSent && (
                          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[9px] flex items-center justify-between">
                            <span>{otpStatus}</span>
                            <span className="font-extrabold animate-pulse">Key Sent</span>
                          </div>
                        )}

                        <div>
                          <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">Your Account Name (Optional)</label>
                          <input
                            type="text"
                            value={phoneUserName}
                            onChange={(e) => setPhoneUserName(e.target.value)}
                            placeholder="Anjali Sharma"
                            className="w-full px-3 py-2 border rounded-lg font-sans text-xs bg-[#141c20] text-white border-[#27343a] focus:outline-none focus:border-[var(--color-accent)]"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">Simulated Verification OTP</label>
                          <input
                            type="text"
                            value={inputOtp}
                            onChange={(e) => setInputOtp(e.target.value)}
                            maxLength={6}
                            placeholder="Hint: 7249"
                            className="w-full px-3 py-2 border rounded-lg font-mono text-xs bg-[#141c20] text-white border-[#27343a] focus:outline-none focus:border-[var(--color-accent)]"
                          />
                        </div>

                        {loginError && (
                          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 font-mono text-[10px]">
                            {loginError}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={!!loginSuccessMsg}
                          className="w-full py-2.5 bg-gradient-to-r from-[var(--color-accent)] to-[#4cd992] text-black hover:brightness-110 font-black uppercase text-xs tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {loginSuccessMsg ? (
                            <RefreshCw className="w-4 h-4 animate-spin text-black" />
                          ) : (
                            <>
                              Verify Phone & Access <ChevronRight className="w-4 h-4 text-black" />
                            </>
                          )}
                        </button>
                      </form>
                    </div>
                  ) : (
                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                      <p className="text-xs text-zinc-400 font-mono">
                        Provision a brand new local cognitive portfolio with customized starting margin credentials.
                      </p>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">Your Full Name</label>
                          <input
                            type="text"
                            value={inputUsername === "Ashish Rajput" ? "" : inputUsername}
                            onChange={(e) => setInputUsername(e.target.value)}
                            placeholder="Anjali Sharma"
                            className="w-full px-3 py-2 border rounded-lg font-sans text-xs bg-[#141c20] text-white border-[#27343a] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">Starting Margin (₹)</label>
                          <input
                            type="number"
                            value={inputBalance}
                            onChange={(e) => setInputBalance(e.target.value)}
                            placeholder="250000"
                            className="w-full px-3 py-2 border rounded-lg font-mono text-xs bg-[#141c20] text-white border-[#27343a] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">User/Initials ID</label>
                          <input
                            type="text"
                            value={inputRollNo === "FKX413" ? "" : inputRollNo}
                            onChange={(e) => setInputRollNo(e.target.value)}
                            placeholder="FKX413"
                            className="w-full px-3 py-2 border rounded-lg font-mono text-xs bg-[#141c20] text-white border-[#27343a] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">Portfolio Segment ID</label>
                          <input
                            type="text"
                            value={inputMeta}
                            onChange={(e) => setInputMeta(e.target.value)}
                            placeholder="STANDARD_PRO"
                            className="w-full px-3 py-2 border rounded-lg font-mono text-xs bg-[#141c20] text-white border-[#27343a] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">User Role Privilege</label>
                        <select
                          value={inputRole}
                          onChange={(e) => setInputRole(e.target.value)}
                          className="w-full px-3 py-2 border rounded-lg font-mono text-xs bg-[#141c20] text-zinc-300 border-[#27343a] focus:outline-none"
                        >
                          <option value="RETAIL TRADER">RETAIL TRADER</option>
                          <option value="QUANT DEVELOPER">QUANT DEVELOPER</option>
                          <option value="ALGO RESEARCHER">ALGO RESEARCHER</option>
                          <option value="PORTFOLIO MANAGER">PORTFOLIO MANAGER</option>
                        </select>
                      </div>

                      {loginError && (
                        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 font-mono text-[10px]">
                          {loginError}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={!!loginSuccessMsg}
                        className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-[#4cd992] text-black hover:brightness-110 font-black uppercase text-xs tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {loginSuccessMsg ? (
                          <RefreshCw className="w-4 h-4 animate-spin text-black" />
                        ) : (
                          <>
                            Generate Key & Authenticate <UserPlus className="w-4 h-4 text-black" />
                          </>
                        )}
                      </button>
                    </form>
                  )}

                </div>

                {/* Handshaking status message modal overlay */}
                {loginSuccessMsg && (
                  <div className="absolute inset-0 bg-[#0c1012]/95 backdrop-blur-sm flex flex-col items-center justify-center gap-4 text-center p-6 z-20 transition-all duration-300 rounded-[18px]">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 flex items-center justify-center text-emerald-400 relative">
                      <RefreshCw className="w-6 h-6 animate-spin text-emerald-400" />
                      <div className="absolute inset-0 bg-emerald-500/5 rounded-2xl animate-ping pointer-events-none"></div>
                    </div>
                    <div className="space-y-1.5 max-w-sm">
                      <span className="font-mono text-[9px] text-emerald-500 tracking-[0.2em] font-black uppercase">SECURE PROTOCOL</span>
                      <p className="font-sans font-bold text-sm text-white">{loginSuccessMsg}</p>
                      <p className="font-mono text-[8.5px] text-zinc-500 leading-normal">
                        Initializing websocket connections, syncing paper trading equity margins, and provisioning sandbox database context.
                      </p>
                    </div>
                  </div>
                )}

              </div>

            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row relative z-10">
        
        {/* LEFT NAV SIDEBAR (Screenshot layout replica config) */}
        <aside className={`w-full lg:w-64 border-b lg:border-b-0 lg:border-r shrink-0 flex flex-col justify-between p-5 transition-all duration-300 ${
          isDark 
            ? "border-[#1c2429] bg-[#0c1012]" 
            : "border-neutral-300 bg-neutral-100"
        }`}>
          <div className="flex flex-col gap-6">
            
            {/* Logo and system heartbeat online sensor block */}
            <div className="flex items-center justify-between border-b pb-4 border-[#1b2529]/60">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse border-2 border-[#0c1012]" style={{ boxShadow: "0 0 8px #10b981" }} />
                <span className="text-lg font-black tracking-tighter uppercase font-sans text-white">AITRADEX<span style={{ color: "var(--color-accent)" }}>.AI</span></span>
              </div>
              <span className="text-[8px] font-mono font-black tracking-widest border px-1.5 py-0.5 rounded border-[#2c3d44]/60 text-[#718a93] uppercase">Desk v1.8</span>
            </div>

            {/* Quick Profile context ID info drawer widget */}
            <div className="flex items-center gap-3 p-2 rounded-xl bg-neutral-900/30 border border-[#1d272b]/50">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-[10px] font-mono text-indigo-400 font-extrabold flex items-center justify-center border border-indigo-500/35">
                {currentUser.initials || "AR"}
              </div>
              <div className="min-w-0">
                <p className="font-sans font-bold text-xs text-white truncate">{currentUser.name || "Ashish Rajput"}</p>
                <span className="font-mono text-[8px] text-zinc-500 block truncate">User ID: {currentUser.id || "FKX413"}</span>
                {currentUser.phone && (
                  <span className="font-mono text-[8px] text-emerald-400 block truncate font-bold">Tel: {currentUser.phone}</span>
                )}
              </div>
            </div>

            {/* Switch selector matching "Market" and "Trades" from image */}
            <div className="p-1 rounded-xl bg-neutral-950/85 grid grid-cols-2 text-center text-[10px] font-mono font-black uppercase border border-[#1b262b]/80">
              <button
                onClick={() => setCurrentSidebarItem("watchlist")}
                className={`py-1.5 rounded-lg border transition-all cursor-pointer ${
                  currentSidebarItem === "watchlist"
                    ? isDark 
                      ? "bg-[#162024] text-white border-[#27383f]" 
                      : "bg-white text-black border-neutral-300"
                    : "text-neutral-500 hover:text-white border-transparent"
                }`}
              >
                Market Terminal
              </button>
              <button
                onClick={() => setCurrentSidebarItem("portfolio")}
                className={`py-1.5 rounded-lg border transition-all cursor-pointer ${
                  currentSidebarItem === "portfolio"
                    ? isDark 
                      ? "bg-[#162024] text-white border-[#27383f]" 
                      : "bg-white text-black border-neutral-300"
                    : "text-neutral-500 hover:text-white border-transparent"
                }`}
              >
                My Portfolio
              </button>
            </div>

            {/* Navigation links matching modern platform desk */}
            <nav className="flex flex-col gap-1.5 font-mono text-xs select-none">
              
              <button
                onClick={() => {
                  setCurrentSidebarItem("watchlist");
                  setActiveTab("trading");
                }}
                className={`group flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                  currentSidebarItem === "watchlist"
                    ? isDark
                      ? "bg-gradient-to-r from-neutral-900 to-neutral-950 border-[#1a2b30] text-white font-extrabold"
                      : "bg-neutral-200 border-neutral-300 text-black font-extrabold"
                    : "border-transparent text-neutral-400 hover:text-white hover:bg-neutral-900/20"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Compass className="w-4 h-4 text-zinc-500 group-hover:text-amber-400 transition" />
                  <span>Watchlist</span>
                </div>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 group-hover:animate-ping" />
              </button>

              <button
                onClick={() => setCurrentSidebarItem("order")}
                className={`group flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                  currentSidebarItem === "order"
                    ? isDark
                      ? "bg-gradient-to-r from-neutral-900 to-neutral-950 border-[#1a2b30] text-white font-extrabold"
                      : "bg-neutral-200 border-neutral-300 text-black font-extrabold"
                    : "border-transparent text-neutral-400 hover:text-white hover:bg-neutral-900/20"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Cpu className="w-4 h-4 text-zinc-500 group-hover:text-cyan-400 transition" />
                  <span>Orders Book</span>
                </div>
                <span className="text-[10px] px-1.5 bg-neutral-800 text-cyan-400 rounded-md font-black">{orders.length}</span>
              </button>

              <button
                onClick={() => setCurrentSidebarItem("portfolio")}
                className={`group flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                  currentSidebarItem === "portfolio"
                    ? isDark
                      ? "bg-gradient-to-r from-neutral-900 to-neutral-950 border-[#1a2b30] text-white font-extrabold"
                      : "bg-neutral-200 border-neutral-300 text-black font-extrabold"
                    : "border-transparent text-neutral-400 hover:text-white hover:bg-neutral-900/20"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Wallet className="w-4 h-4 text-zinc-500 group-hover:text-purple-400 transition" />
                  <span>Portfolio</span>
                </div>
                <span className="text-[9.5px] text-[#718a93] font-bold">₹{(currentUser.balance || 250000).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
              </button>

              <button
                onClick={() => setCurrentSidebarItem("account")}
                className={`group flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                  currentSidebarItem === "account"
                    ? isDark
                      ? "bg-gradient-to-r from-neutral-900 to-neutral-950 border-[#1a2b30] text-white font-extrabold"
                      : "bg-neutral-200 border-neutral-300 text-black font-extrabold"
                    : "border-transparent text-neutral-400 hover:text-white hover:bg-neutral-900/20"
                }`}
              >
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-zinc-500 group-hover:text-emerald-400 transition" />
                  <span>Account</span>
                </div>
                <span className="text-[9px] px-1 bg-emerald-500/10 text-emerald-500 rounded font-bold uppercase">SECURE</span>
              </button>

              <button
                onClick={handleLogoutClear}
                className="group flex items-center justify-between px-3 py-2.5 rounded-xl border border-dashed border-rose-500/20 text-rose-400 hover:text-white hover:bg-rose-500/15 transition-all cursor-pointer font-mono"
                title="Disconnect your secure local sandbox terminal session"
              >
                <div className="flex items-center gap-3">
                  <LogOut className="w-4 h-4 text-rose-500/60 group-hover:text-rose-400 transition" />
                  <span>Log Out Session</span>
                </div>
                <span className="text-[8px] font-black uppercase tracking-widest text-rose-500/70">Quit</span>
              </button>

            </nav>

          </div>

        </aside>

        {/* MAIN DISPLAY REGION */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* HEADER BAR STATUS DISPLAY MODULE */}
          <header className={`px-6 py-4 border-b flex flex-col md:flex-row items-center justify-between gap-4 transition-all duration-300 ${
            isDark ? "border-[#1c2429] bg-[#0c1113]/95backdrop-blur" : "border-neutral-300 bg-white/95"
          }`}>
            
            {/* Balance panel exactly matching screenshot layout ($4,999.95 Up 20%) */}
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1a2529] border border-[#2b3a3f] flex items-center justify-center">
                  <Coins className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-[#718a93] block">Account Balance</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-mono font-extrabold text-white">
                      ₹{currentUser.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || "2,50,000.00"}
                    </span>
                    <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-1.5 py-0.5 rounded font-black flex items-center gap-0.5">
                      <ArrowUpRight className="w-2.5 h-2.5" /> 20.4%
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick statistics readout */}
              <div className="hidden sm:flex items-center gap-4 text-xs font-mono border-l pl-6 border-[#27353b]/50">
                <div>
                  <span className="text-[8px] text-[#718a93] uppercase block font-black">Active Asset</span>
                  <span className="text-white font-bold">{selectedAssetTicker}</span>
                </div>
                <div>
                  <span className="text-[8px] text-[#718a93] uppercase block font-black">Session Status</span>
                  <span className={sessionStats.isBullish ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                    {sessionStats.isBullish ? "BULLISH DEMAND" : "BEARISH PRESSURE"}
                  </span>
                </div>
              </div>
            </div>

            {/* Config and styling sliders shortcut panel */}
            <div className="flex items-center gap-2">
              {/* Quick Period filters from image screen */}
              <div className="flex items-center gap-1 border border-[#1d272b] p-1 bg-[#0c1012] font-mono text-[9px] font-black uppercase text-[#718a93]">
                {["1D", "1W", "1M", "6M", "1Y"].map((period) => (
                  <button 
                    key={period} 
                    className={`px-2.5 py-1 whitespace-nowrap transition cursor-pointer hover:text-white ${period === "1D" ? "bg-[#1d2a30] text-emerald-400 font-bold border border-[#2d3a3f]" : ""}`}
                  >
                    {period}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowCustomizer(!showCustomizer)}
                className={`px-3 py-1.5 border font-black text-[10px] uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer rounded-lg ${
                  showCustomizer 
                    ? "bg-[var(--color-accent)] text-black border-transparent" 
                    : isDark
                      ? "bg-neutral-900 hover:bg-neutral-800 text-white border-neutral-800"
                      : "bg-neutral-100 hover:bg-neutral-200 text-black border-neutral-300"
                }`}
                title="Design Cosmetics Hub"
              >
                <Sliders className="w-3.5 h-3.5" />
                Customize UI
              </button>

              <button
                onClick={() => setIsDark(!isDark)}
                className={`p-2 border transition rounded-lg cursor-pointer ${
                  isDark 
                    ? "bg-white text-black border-white hover:bg-neutral-100" 
                    : "bg-black text-white border-black hover:opacity-85"
                }`}
                title="Light / Dark Scheme Color Mode Toggle"
              >
                {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>

          </header>

          {/* Dynamic builder cust drawer dropdown */}
          {showCustomizer && (
            <div className="px-6 pt-4 animate-fade-in">
              <UICustomizer
                themeConfig={uiTheme}
                setThemeConfig={setUiTheme}
                isDark={isDark}
              />
            </div>
          )}

          {/* PRIMARY SCREEN ROUTER WORKSPACE */}
          <main className={`flex-1 p-6 flex flex-col gap-6 relative overflow-y-auto ${
            uiTheme.density === "compact" 
              ? "p-3 gap-3 text-xs" 
              : uiTheme.density === "spacious" 
                ? "p-8 gap-8" 
                : "p-6 gap-6"
          }`}>
            
            {/* VIEW 1: WATCHLIST TRADING TERMINAL */}
            {currentSidebarItem === "watchlist" && (
              <div className="flex flex-col gap-6">
                
                {/* Premium Live Watchlist Grid */}
                <div className="flex flex-col p-5 rounded-2xl border border-[#1b2529] bg-[#0c1012]/80 backdrop-blur-md gap-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="font-mono text-[10px] font-black uppercase tracking-[0.25em] text-emerald-400">
                        Interactive Market Workspace — LIVE WATCHLIST
                      </span>
                      <p className="text-zinc-400 text-xs">
                        Select any asset below to live-plot candlestick price indicators and access the automated custom options trading terminal.
                      </p>
                    </div>

                    {/* Stock Search Input */}
                    <div className="relative w-full md:w-80">
                      <input
                        type="text"
                        value={watchlistSearch}
                        onChange={(e) => setWatchlistSearch(e.target.value)}
                        placeholder="Search stock ticker (e.g. RELIANCE)..."
                        className="w-full px-3.5 py-2 pl-9 text-xs font-mono rounded-xl bg-[#141c20] text-white border border-[#27343a] focus:outline-none focus:border-amber-500 placeholder-zinc-500"
                      />
                      <svg
                        className="absolute left-3 top-2.5 w-3.5 h-3.5 text-zinc-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.5"
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                      {watchlistSearch && (
                        <button
                          onClick={() => setWatchlistSearch("")}
                          className="absolute right-3 top-2 text-zinc-400 hover:text-white font-mono text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Market Category Tabs Selection */}
                  <div className="flex flex-wrap gap-2 border-b border-[#1b2529] pb-3">
                    <button
                      onClick={() => setWatchlistTab("nifty50")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider uppercase transition cursor-pointer select-none border ${
                        watchlistTab === "nifty50"
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/40"
                          : "bg-[#141c20] text-zinc-400 border-transparent hover:text-white"
                      }`}
                    >
                      🇮🇳 Nifty 50 Stocks ({SUPPORTED_ASSETS.filter(a => a.assetClass === "EQUITY" && a.ticker !== "NIFTY-50").length})
                    </button>
                    <button
                      onClick={() => setWatchlistTab("crypto")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider uppercase transition cursor-pointer select-none border ${
                        watchlistTab === "crypto"
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/40"
                          : "bg-[#141c20] text-zinc-400 border-transparent hover:text-white"
                      }`}
                    >
                      🪙 Crypto Coins
                    </button>
                    <button
                      onClick={() => setWatchlistTab("forex_futures")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider uppercase transition cursor-pointer select-none border ${
                        watchlistTab === "forex_futures"
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/40"
                          : "bg-[#141c20] text-zinc-400 border-transparent hover:text-white"
                      }`}
                    >
                      📈 Forex & Commodities
                    </button>
                    <button
                      onClick={() => setWatchlistTab("all")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider uppercase transition cursor-pointer select-none border ${
                        watchlistTab === "all"
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/40"
                          : "bg-[#141c20] text-zinc-400 border-transparent hover:text-white"
                      }`}
                    >
                      🌐 All Symbols
                    </button>
                  </div>

                  {/* Watchlist Scroller Grid */}
                  <div className="max-h-[300px] overflow-y-auto pr-1 select-none custom-scrollbar">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2.5">
                      {SUPPORTED_ASSETS.filter((asset) => {
                        // Category tab filter
                        if (watchlistTab === "nifty50") {
                          if (asset.assetClass !== "EQUITY" || asset.ticker === "NIFTY-50") return false;
                        } else if (watchlistTab === "crypto") {
                          if (asset.assetClass !== "CRYPTO") return false;
                        } else if (watchlistTab === "forex_futures") {
                          if (asset.assetClass !== "FOREX" && asset.assetClass !== "FUTURES" && asset.ticker !== "NIFTY-50") return false;
                        }

                        // Search query filter
                        if (watchlistSearch) {
                          const query = watchlistSearch.toLowerCase();
                          return (
                            asset.ticker.toLowerCase().includes(query) ||
                            asset.name.toLowerCase().includes(query)
                          );
                        }
                        return true;
                      }).map((asset) => {
                        const isSelected = selectedAssetTicker === asset.ticker;
                        
                        // Determinisitc simulated direction and price color codes
                        const charCodeSum = asset.ticker.charCodeAt(0) + (asset.ticker.charCodeAt(1) || 0);
                        const isBullishSim = charCodeSum % 2 === 0;
                        const changePercentSim = isBullishSim 
                          ? `+${((charCodeSum % 15) * 0.15 + 0.1).toFixed(2)}%` 
                          : `-${((charCodeSum % 11) * 0.13 + 0.15).toFixed(2)}%`;

                        const isUsd = asset.ticker.includes("USD") || asset.ticker === "GOLD" || asset.ticker === "CRUDEOIL";
                        const currSymbol = isUsd ? "$" : "₹";

                        return (
                          <div
                            key={asset.ticker}
                            onClick={() => setSelectedAssetTicker(asset.ticker)}
                            className={`p-2.5 rounded-xl border transition-all duration-200 cursor-pointer font-mono relative flex flex-col justify-between h-[80px] ${
                              isSelected
                                ? "border-amber-500 bg-amber-500/15 shadow-[0_0_12px_rgba(245,158,11,0.25)] ring-1 ring-amber-500/30"
                                : isDark
                                  ? "border-neutral-800 bg-[#12191c]/60 hover:border-neutral-700 hover:bg-[#152024]"
                                  : "border-neutral-200 bg-neutral-50 hover:bg-neutral-100 hover:border-neutral-300"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-1 w-full">
                              <div className="min-w-0 flex-1">
                                <span className="font-sans font-extrabold text-[11px] leading-tight text-white block truncate uppercase" title={asset.name}>
                                  {asset.ticker}
                                </span>
                                <span className="block text-[8px] text-zinc-500 truncate mt-0.5 leading-none font-medium">
                                  {asset.name}
                                </span>
                              </div>
                              <span className={`text-[8.5px] font-black font-mono leading-none px-1 py-0.5 rounded ${
                                isBullishSim ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                              }`}>
                                {changePercentSim}
                              </span>
                            </div>

                            <div className="flex items-end justify-between mt-1 pt-1 border-t border-neutral-800/20">
                              <span className="block font-mono text-[10.5px] font-black text-white leading-none">
                                {currSymbol}
                                {(asset.ticker === selectedAssetTicker ? latestPriceValue : asset.basePrice).toLocaleString('en-IN', { 
                                  minimumFractionDigits: isUsd && !asset.ticker.includes("USD") ? 1 : 2, 
                                  maximumFractionDigits: isUsd && !asset.ticker.includes("USD") ? 1 : 2 
                                })}
                              </span>
                              
                              <span className="text-[7.5px] font-extrabold px-1 text-[#718a93] bg-[#1a2124] rounded-sm transform scale-90 translate-x-[2px]">
                                {asset.assetClass}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Tab select option inside discover panel */}
                <div className="flex flex-col md:flex-row md:items-center justify-between border-b pb-4 border-[#1c2429] gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#718a93] font-mono">SELECTED WORKSPACE TICKER:</span>
                    <span className="text-xs font-mono font-black text-amber-400 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-lg uppercase">
                      {selectedAssetTicker} — {SUPPORTED_ASSETS.find(a => a.ticker === selectedAssetTicker)?.name}
                    </span>

                    {/* Live market connection toggle widget */}
                    <div className="flex items-center gap-2 bg-[#0c1012] border border-[#1c2429] px-2 py-1 rounded-xl">
                      <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-zinc-400">FEED LEVEL:</span>
                      <button
                        onClick={() => setIsLiveMarketData(!isLiveMarketData)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[9.5px] font-black uppercase transition-all duration-300 cursor-pointer ${
                          isLiveMarketData
                            ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.15)] animate-pulse"
                            : "bg-orange-500/10 border border-orange-500/30 text-orange-400"
                        }`}
                        title="Click to switch between Sandboxed trading and real-time live data"
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${isLiveMarketData ? "bg-emerald-400 animate-ping" : "bg-orange-400"}`}></span>
                        {isLiveMarketData ? "LIVE EXCH STREAM" : "PORTFOLIO SIM"}
                      </button>

                      {isLiveMarketData && (selectedAssetTicker === "BTC-USD" || selectedAssetTicker === "ETH-USD") && (
                        <span className="text-[8.5px] font-mono text-emerald-500/80 uppercase tracking-widest animate-pulse font-extrabold">
                          (Binance Web Node)
                        </span>
                      )}

                      {isLiveMarketData && !(selectedAssetTicker === "BTC-USD" || selectedAssetTicker === "ETH-USD") && (
                        <span className="text-[8.5px] font-mono text-amber-500/80 uppercase tracking-widest font-extrabold max-w-[140px] truncate" title="Indian/Forex assets run on realistic sandbox simulation feeds">
                          (Engine Simulated)
                        </span>
                      )}

                      {isFeedLoading && (
                        <RefreshCw className="w-3 h-3 text-emerald-400 animate-spin" />
                      )}
                    </div>
                  </div>

                  <div 
                    className={`p-1 flex gap-1 font-bold border rounded-lg ${
                      getBorderClass(uiTheme.borderStyle)
                    } ${
                      isDark ? "bg-neutral-950 border-[#1c2429]" : "bg-[#f5f5f5] border-neutral-300"
                    }`}
                  >
                    <button
                      onClick={() => setActiveTab("trading")}
                      className={`px-4 py-2 rounded-md font-black uppercase text-[10px] tracking-wider transition-all cursor-pointer ${
                        activeTab === "trading"
                          ? "bg-white text-black font-extrabold shadow"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      Terminal Chart & Calc
                    </button>
                    <button
                      onClick={() => setActiveTab("rl-agent")}
                      className={`px-4 py-2 rounded-md font-black uppercase text-[10px] tracking-wider transition-all cursor-pointer ${
                        activeTab === "rl-agent"
                          ? "bg-white text-black font-extrabold shadow"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      RL Agent Optimizer
                    </button>
                    <button
                      onClick={() => setActiveTab("options")}
                      className={`px-4 py-2 rounded-md font-black uppercase text-[10px] tracking-wider transition-all cursor-pointer ${
                        activeTab === "options"
                          ? "bg-white text-black font-extrabold shadow"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      Strategy Payoff F&O
                    </button>
                  </div>
                </div>

                {/* ACTIVE TAB ROUTER CONTENT */}
                {activeTab === "trading" && (
                  <div className="flex flex-col gap-6">
                    
                    {/* GIANT SPOT PRICE READOUT RAMP */}
                    <div 
                      className={`p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all duration-300 ${
                        getBorderClass(uiTheme.borderStyle)
                      } ${
                        isDark ? "bg-black/40 border-[#1c2429]" : "bg-white/95 border-neutral-300"
                      }`}
                      style={{ borderColor: uiTheme.borderStyle === "double" ? "var(--color-accent)" : "" }}
                    >
                      <div>
                        <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#718a93] mb-2 font-mono">
                          {activeAsset.name} / Live Spot Price Ticker
                        </h2>
                        <div className="flex flex-wrap items-baseline gap-4 md:gap-6">
                          <h1 className="text-5xl sm:text-6xl font-sans font-black tracking-tighter leading-none text-white">
                            ₹{latestPriceValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </h1>
                          <span className={`text-xl font-mono font-black ${
                            sessionStats.isBullish ? "text-emerald-400" : "text-rose-400"
                          }`}>
                            {sessionStats.isBullish ? "+" : ""}{sessionStats.change.toFixed(2)} ({sessionStats.changePct >= 0 ? "+" : ""}{sessionStats.changePct.toFixed(2)}%)
                          </span>
                        </div>
                      </div>
                      
                      <div className="md:text-right border-t md:border-t-0 pt-4 md:pt-0 w-full md:w-auto border-[#1c2429]">
                        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#718a93] mb-1 font-mono">AI REAL-TIME SENTIMENT</p>
                        <p className={`text-2xl sm:text-3xl font-black italic tracking-tight ${
                          sessionStats.isBullish ? "text-emerald-400" : "text-rose-400"
                        }`}>
                          {sessionStats.isBullish ? "AGGRESSIVE LONG PRESSURE" : "DISTRIBUTION VOLATILITY"}
                        </p>
                      </div>
                    </div>

                    {/* TWO-COLUMN SYSTEM: LEFT CHART, RIGHT POSITION CALCULATOR */}
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                      
                      {/* Left side (Chart + AI recognizers take 2 columns) */}
                      <div className="xl:col-span-2 flex flex-col gap-6">
                        
                        {/* Interactive technical chart (supports Candle & Glow line!) */}
                        <BrokerChart
                          candles={candles}
                          trades={plottedTrades}
                          selectedAsset={selectedAssetTicker}
                          isDark={isDark}
                          selectedTimeframe={selectedTimeframe}
                          onTimeframeChange={setSelectedTimeframe}
                        />

                        {/* Interactive Quick-Punch Trading Desk Component */}
                        <QuickPunchConsole
                          currentPrice={latestPriceValue}
                          selectedAsset={selectedAssetTicker}
                          assetClass={activeAsset.assetClass}
                          isDark={isDark}
                          onPlaceTradeSignal={handlePlaceTradeMarker}
                        />

                        {/* Gemini Cognitive pattern analyzer */}
                        <AIPriceAnalysis
                          candles={candles}
                          selectedAsset={selectedAssetTicker}
                          isDark={isDark}
                        />

                        {/* Live Alert automation engine */}
                        <RealTimeAnalyticsEngine
                          candles={candles}
                          selectedAsset={selectedAssetTicker}
                          isDark={isDark}
                          onApplyVolatilityShock={handleApplyVolatilityShock}
                        />

                        {/* Search Grounded Financial News Hub */}
                        <AINewsGrounding
                          selectedAsset={selectedAssetTicker}
                          isDark={isDark}
                        />

                        {/* Paper Order Execution gateway portal */}
                        <BrokerageGateway
                          currentPrice={latestPriceValue}
                          selectedAsset={selectedAssetTicker}
                          selectedAssetClass={activeAsset.assetClass}
                          isDark={isDark}
                          onPlaceTradeSignal={handlePlaceTradeMarker}
                          onPositionsChange={handlePositionsUpdate}
                          latestPunchedTrade={latestPunchedTrade}
                          activePositions={activePositions}
                          setActivePositions={setActivePositions}
                        />

                      </div>

                      {/* Right side Position Size Calculator Module (Screenshot matched layout!) */}
                      <div className="flex flex-col gap-6">
                        
                        <div className={`p-6 border-2 flex flex-col justify-between transition-all ${
                          isDark 
                            ? "bg-[#0c1012] border-[#1d272b] text-[#cfd9df]" 
                            : "bg-white border-neutral-300 text-black"
                        }`} style={{ borderRadius: "16px" }} id="interactive-position-size-calculator">
                          
                          <div>
                            <div className="flex items-center justify-between border-b border-[#253238] pb-4 mb-5">
                              <div>
                                <span className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-amber-500">REAL-TIME POSITION SCALING</span>
                                <h3 className="text-base font-black uppercase tracking-tight text-white flex items-center gap-1.5 mt-0.5">
                                  <Activity className="w-4 h-4 text-amber-500" /> Position calculator
                                </h3>
                              </div>
                              <span className="text-[10px] font-mono px-2 py-1 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 font-bold uppercase">
                                Formula Active
                              </span>
                            </div>

                            {/* Focus item text display */}
                            <div className="mb-4">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">Asset Instrument</label>
                              <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400 font-mono text-xs font-bold uppercase">
                                  focus
                                </span>
                                <input
                                  type="text"
                                  readOnly
                                  value={selectedAssetTicker}
                                  className="w-full pl-14 pr-3 py-2 border rounded-lg font-mono font-black text-xs uppercase bg-[#141c20] text-amber-400 border-[#27343a] focus:outline-none"
                                />
                              </div>
                            </div>

                            {/* Opening Entry Price */}
                            <div className="grid grid-cols-2 gap-3 mb-4">
                              <div>
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">Opening Price (₹)</label>
                                <input
                                  type="number"
                                  value={calcOpening}
                                  onChange={(e) => setCalcOpening(e.target.value)}
                                  className="w-full px-3 py-2 border rounded-lg font-mono font-bold text-xs bg-[#141c20] text-white border-[#27343a] focus:ring-1 focus:ring-amber-500 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">Stop Loss Price (₹)</label>
                                <input
                                  type="number"
                                  value={calcStopLoss}
                                  onChange={(e) => setCalcStopLoss(e.target.value)}
                                  className="w-full px-3 py-2 border rounded-lg font-mono font-bold text-xs bg-[#141c20] text-white border-[#27343a] focus:ring-1 focus:ring-amber-500 focus:outline-none"
                                />
                              </div>
                            </div>

                            {/* Capital Balance Account */}
                            <div className="mb-4">
                              <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">Account Portfolio Balance (₹)</label>
                              <input
                                type="number"
                                value={calcBalance}
                                onChange={(e) => setCalcBalance(e.target.value)}
                                className="w-full px-3 py-2 border rounded-lg font-mono font-bold text-xs bg-[#141c20] text-white border-[#27343a] focus:ring-1 focus:ring-amber-500 focus:outline-none"
                              />
                            </div>

                            {/* Risk Percentage Ratio */}
                            <div className="mb-5">
                              <div className="flex justify-between items-center mb-1.5">
                                <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#718a93]">Account Risk Ratio (%)</label>
                                <span className="font-mono text-xs font-black text-amber-400">{calcRisk}%</span>
                              </div>
                              <input
                                type="range"
                                min="0.25"
                                max="10"
                                step="0.25"
                                value={calcRisk}
                                onChange={(e) => setCalcRisk(e.target.value)}
                                className="w-full accent-amber-500 bg-neutral-800"
                              />
                              <div className="flex justify-between text-[8px] font-mono tracking-wider text-neutral-500 mt-1 uppercase">
                                <span>0.25% (Conservative)</span>
                                <span>10% (Institutional ceiling)</span>
                              </div>
                            </div>

                            {/* Direct calculate trigger button */}
                            <button
                              onClick={() => {
                                // Add a pleasant confirmation log
                                console.log("Calculated sizing context perfectly", calculatorResults);
                              }}
                              className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-black text-xs font-black uppercase tracking-widest transition rounded-xl flex items-center justify-center gap-2"
                              style={{ boxShadow: "0 0 12px rgba(245, 158, 11, 0.2)" }}
                            >
                              <Activity className="w-4 h-4 animate-bounce" /> Calculate Position Sizing
                            </button>
                          </div>

                          {/* OUTPUT DISPLAY SEGMENT */}
                          <div className="mt-8 pt-6 border-t border-[#253238] flex flex-col gap-4">
                            <span className="font-mono text-[9px] uppercase tracking-widest text-[#718a93] block">Calculation mathematical Output</span>
                            
                            <div className="grid grid-cols-2 gap-3">
                              
                              <div className="p-3 bg-[#111c20] border border-[#23353e] rounded-xl flex flex-col justify-center">
                                <span className="text-[8px] font-mono uppercase tracking-widest text-neutral-400 block mb-1">Units (Deal Size)</span>
                                <span className="text-2xl font-mono font-black text-white">{calculatorResults.units.toLocaleString()}</span>
                                <span className="text-[8.5px] text-[#718a93] font-mono uppercase mt-0.5">shares/contracts</span>
                              </div>

                              <div className="p-3 bg-[#111c20] border border-[#23353e] rounded-xl flex flex-col justify-center">
                                <span className="text-[8px] font-mono uppercase tracking-widest text-neutral-400 block mb-1">Amount At Risk</span>
                                <span className="text-2xl font-mono font-black text-emerald-400">₹{calculatorResults.amountAtRisk.toLocaleString()}</span>
                                <span className="text-[8.5px] text-[#718a93] font-mono uppercase mt-0.5">max capital drawdown</span>
                              </div>

                            </div>

                            <div className="p-2.5 bg-neutral-900/40 rounded-lg text-[9.5px] leading-relaxed text-[#8fa2aa] border border-amber-500/10 flex items-start gap-2">
                              <HelpCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                              <p>
                                Formula is scaled precisely: <code>Units = Portfolio Balance * Risk% / (Entry Price - Stop Loss Price)</code>. Protects capital against tail volatility risks.
                              </p>
                            </div>

                          </div>

                        </div>

                        {/* Technical alert flags brief info */}
                        <div className="p-5 rounded-2xl bg-neutral-900/25 border border-[#1d272b] flex flex-col gap-3">
                          <h4 className="font-sans font-bold text-xs text-white flex items-center gap-1.5 uppercase font-[#cfd9df]">
                            <Bell className="w-3.5 h-3.5 text-amber-400" /> Auto pattern alert flags
                          </h4>
                          <p className="text-[10px] text-zinc-400 leading-normal">
                            System monitored automated notifications are enabled for {selectedAssetTicker}. Neural triggers auto-calculate SL distances.
                          </p>
                        </div>

                      </div>

                    </div>

                    {/* BENTO GRID ROW CONTAINING 3 DETAILED METRICS BLOCKS (Match screenshot bottom cards!) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
                      
                      {/* Bento 1: Economic Events Table */}
                      <div className="p-5 bg-[#0c1012] border border-[#1c2429] rounded-2xl flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between border-b border-[#1f272a] pb-3 mb-3">
                            <span className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-[#718a93]">Macroeconomic timeline</span>
                            <div className="flex items-center gap-1.5 text-zinc-400">
                              <Calendar className="w-3.5 h-3.5" />
                              <span className="text-[10px] font-bold font-mono">FRIDAY, JUNE 20</span>
                            </div>
                          </div>
                          
                          <h3 className="text-sm font-sans font-black uppercase tracking-tight text-white mb-4">Economic events</h3>
                          
                          <div className="flex flex-col gap-3 font-mono text-xs">
                            
                            <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-900/30 border border-[#1c2429] hover:bg-neutral-800/20">
                              <div className="flex items-center gap-2">
                                <span className="text-base" title="United States">🇺🇸</span>
                                <div>
                                  <span className="text-[8px] text-neutral-400 block font-mono">00:00 • US TRADE</span>
                                  <span className="text-white font-bold block leading-none mt-0.5">PPI MoM index</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="text-[8px] text-zinc-500 block">FORECAST PREV</span>
                                <span className="text-rose-400 font-bold font-mono text-[11px]">-0.4% / -0.2%</span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-900/30 border border-[#1c2429] hover:bg-neutral-800/20">
                              <div className="flex items-center gap-2">
                                <span className="text-base" title="Germany">🇩🇪</span>
                                <div>
                                  <span className="text-[8px] text-neutral-400 block font-mono">02:30 • EUROPE</span>
                                  <span className="text-white font-bold block leading-none mt-0.5">PPI YoY rate</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="text-[8px] text-zinc-500 block">FORECAST PREV</span>
                                <span className="text-emerald-400 font-bold font-mono text-[11px]">+0.2% / -0.6%</span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-900/30 border border-[#1c2429] hover:bg-neutral-800/20">
                              <div className="flex items-center gap-2">
                                <span className="text-base" title="Japan">🇯🇵</span>
                                <div>
                                  <span className="text-[8px] text-neutral-400 block font-mono">02:50 • NIKKEI</span>
                                  <span className="text-white font-bold block leading-none mt-0.5">Core CPI inflation</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="text-[8px] text-zinc-500 block">FORECAST PREV</span>
                                <span className="text-white font-bold font-mono text-[11px]">2.2% / 2.3%</span>
                              </div>
                            </div>

                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#1f272a] flex items-center justify-between">
                          <span className="text-[9px] text-[#718a93] font-mono uppercase">Global data feed</span>
                          <span className="text-[9px] text-emerald-400 font-mono font-black animate-pulse flex items-center gap-1">● AUTOMATED SCANNER ACTIVE</span>
                        </div>
                      </div>

                      {/* Bento 2: Markets Live Activity */}
                      <div className="p-5 bg-[#0c1012] border border-[#1c2429] rounded-2xl flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between border-b border-[#1f272a] pb-3 mb-3">
                            <span className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-[#718a93]">Orderbook feeds</span>
                            <div className="flex items-center gap-1.5 text-zinc-400">
                              <Activity className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-[10px] font-bold font-mono">LIVE BOOK DEPT</span>
                            </div>
                          </div>

                          <h3 className="text-sm font-sans font-black uppercase tracking-tight text-white mb-4">Markets Activity</h3>

                          <div className="flex flex-col gap-2 font-mono text-xs">
                            
                            <div className="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-[#1c2429]">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded bg-[#201d1d] text-[10px] font-bold text-amber-500 flex items-center justify-center border border-amber-500/20">฿</div>
                                <span className="text-white font-extrabold text-[11px]">BTC/USD</span>
                              </div>
                              <div className="text-right">
                                <span className="text-white block font-bold text-xs">$64,250.00</span>
                                <span className="text-rose-500 text-[10px] block">-0.68%</span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-[#1c2429]">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded bg-[#1d1f20] text-[10px] font-bold text-indigo-400 flex items-center justify-center border border-indigo-500/20">Ξ</div>
                                <span className="text-white font-extrabold text-[11px]">ETH/USD</span>
                              </div>
                              <div className="text-right">
                                <span className="text-white block font-bold text-xs">$3,120.45</span>
                                <span className="text-rose-500 text-[10px] block">-1.15%</span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between p-2 rounded-lg border border-transparent hover:border-[#1c2429]">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded bg-emerald-500/10 text-[10px] font-bold text-emerald-400 flex items-center justify-center border border-emerald-500/20">R</div>
                                <span className="text-white font-extrabold text-[11px] uppercase">Reliance</span>
                              </div>
                              <div className="text-right">
                                <span className="text-white block font-bold text-xs">₹2,852.10</span>
                                <span className="text-emerald-400 text-[10px] block">+0.94%</span>
                              </div>
                            </div>

                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#1f272a] flex items-center justify-between text-[9px] font-mono text-zinc-500">
                          <span>Updated constant 1s</span>
                          <span className="text-amber-500 uppercase tracking-widest font-black">24h Alpha tracking</span>
                        </div>
                      </div>

                      {/* Bento 3: Clocks with silhouette Vector Map background! */}
                      <div className="p-5 bg-[#0c1012] border border-[#1c2429] rounded-2xl flex flex-col justify-between relative overflow-hidden">
                        
                        {/* Background subtle World Silhouette Map Overlay */}
                        <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.04] flex items-center justify-center">
                          <svg className="w-full h-full p-2" viewBox="0 0 100 50" fill="currentColor">
                            <path d="M15,10 h10 v5 h-10 Z M55,20 h15 v8 h-15 Z M30,30 h8 v4 h-8 Z M70,12 h12 v10 h-12 Z M5,18 h5 v3 h-5 Z M42,8 h6 v4 h-6 Z" />
                            <circle cx="20" cy="25" r="3" />
                            <circle cx="65" cy="18" r="4" />
                            <circle cx="85" cy="35" r="2.5" />
                          </svg>
                        </div>

                        <div className="relative z-10">
                          <div className="flex items-center justify-between border-b border-[#1f272a] pb-3 mb-3">
                            <span className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-[#718a93]">Global trading clocks</span>
                            <div className="flex items-center gap-1 text-zinc-400">
                              <Globe className="w-3.5 h-3.5" />
                              <span className="text-[10px] font-bold font-mono">UTX STANDARD</span>
                            </div>
                          </div>

                          <h3 className="text-sm font-sans font-black uppercase tracking-tight text-white mb-4">Market Hours</h3>

                          <div className="flex flex-col gap-3 font-mono text-xs">
                            
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                                <span className="text-white font-bold font-mono">NEW YORK (NYSE)</span>
                              </div>
                              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wide bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                                Open (Countdown Active)
                              </span>
                            </div>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-[#1c2429]" />
                                <span className="text-neutral-400 font-mono">LONDON (LSE)</span>
                              </div>
                              <span className="text-[10px] text-[#718a93] font-bold bg-[#172023] px-2 py-0.5 rounded uppercase">
                                Closed (Inactive)
                              </span>
                            </div>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                                <span className="text-white font-bold font-mono">TOKYO (TSE)</span>
                              </div>
                              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wide bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                                Open (Countdown Active)
                              </span>
                            </div>

                          </div>
                        </div>

                        <div className="relative z-10 mt-4 pt-3 border-t border-[#1f272a] flex items-center justify-between text-[9px] font-mono text-zinc-500">
                          <span>Map overlay standard alpha 3</span>
                          <span className="text-[#a4b3b6] uppercase font-black">Coordinated UTC</span>
                        </div>
                      </div>

                    </div>

                  </div>
                )}

                {activeTab === "rl-agent" && (
                  <RLAgentPanel
                    candles={candles}
                    selectedAsset={selectedAssetTicker}
                    isDark={isDark}
                    onRunTestTradeMarker={handleLoadMultipleMarkers}
                  />
                )}

                {activeTab === "options" && (
                  <FOStrategyBuilder
                    underlyingPrice={latestPriceValue}
                    isDark={isDark}
                  />
                )}

              </div>
            )}

            {/* VIEW 2: ORDERS BOOK BOOK */}
            {currentSidebarItem === "order" && (
              <div className="animate-fade-in flex flex-col gap-6">
                
                <div className="border-b pb-4 border-[#1c2429] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <span className="font-mono text-[9px] font-black uppercase tracking-[0.25em] text-cyan-400">Ledger Audit Trace</span>
                    <h2 className="text-2xl font-sans font-black uppercase tracking-tight text-white mt-1">
                      Orders Book & Active handshakes
                    </h2>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-3 py-1 rounded font-black font-mono">
                      {orders.length} TOTAL ACTIONS
                    </span>
                  </div>
                </div>

                <div className={`border overflow-hidden rounded-2xl ${isDark ? "border-neutral-800 bg-neutral-950/65" : "border-neutral-200 bg-white"}`}>
                  <div className="p-4 bg-neutral-900/35 border-b border-neutral-800 flex items-center justify-between font-mono text-[10px] font-black uppercase text-zinc-400">
                    <span>Active Executions List</span>
                    <span className="text-emerald-400 flex items-center gap-1">● Handshake Core Online</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-mono text-xs">
                      <thead>
                        <tr className="border-b border-neutral-800 bg-neutral-900/10 text-[9px] font-black text-neutral-500 uppercase tracking-wider">
                          <th className="p-3">Order Ref</th>
                          <th className="p-3">Trading Timestamp</th>
                          <th className="p-3">Symbol</th>
                          <th className="p-3">Direction</th>
                          <th className="p-3">Type</th>
                          <th className="p-3 text-right">Quantity</th>
                          <th className="p-3 text-right">Avg Price</th>
                          <th className="p-3 text-right">Total Outflow</th>
                          <th className="p-3 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="p-12 text-center text-zinc-500 font-bold uppercase tracking-wider font-mono">
                              No sandbox trades placed in active session yet. Navigate to Watchlist to submit.
                            </td>
                          </tr>
                        ) : (
                          orders.map((ord: any, index: number) => {
                            const isBuy = ord.type === "BUY";
                            const value = ord.price * ord.qty;
                            return (
                              <tr key={index} className="border-b border-neutral-900/40 hover:bg-[#111] transition-colors leading-none">
                                <td className="p-3 font-semibold text-zinc-400">{ord.id}</td>
                                <td className="p-3 text-[10px] text-zinc-500">
                                  {new Date(ord.timestamp).toLocaleTimeString()}<br/>
                                  <span className="text-[9px] text-zinc-600 font-bold">{new Date(ord.timestamp).toLocaleDateString()}</span>
                                </td>
                                <td className="p-3 font-semibold text-white">{ord.asset}</td>
                                <td className="p-3">
                                  <span className={`px-2 py-0.5 rounded font-black text-[9px] leading-none ${
                                    isBuy ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                  }`}>
                                    {ord.type}
                                  </span>
                                </td>
                                <td className="p-3 text-[10px] font-black text-[#718a93] uppercase">{ord.orderStyle}</td>
                                <td className="p-3 text-right text-white font-bold">{ord.qty}</td>
                                <td className="p-3 text-right font-semibold text-white">₹{ord.price?.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</td>
                                <td className="p-3 text-right font-black text-white">₹{value?.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</td>
                                <td className="p-3 text-center">
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-400 text-black text-[9px] tracking-widest font-black uppercase shadow-[0_0_8px_rgba(16,185,129,0.2)]">
                                    {ord.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-r from-neutral-900 to-neutral-950 border border-[#1c2429] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="max-w-xl">
                    <h3 className="font-sans font-black text-sm text-white mb-1 uppercase">KOTAK NEO SESSION TIMELINE</h3>
                    <p className="font-mono text-[10px] text-zinc-400 leading-normal">
                      Connecting your Kotak Securities Neo keychain dynamically channels live trades to the order book. In test sandbox mode, simulated liquidity-matching fills are instantiated instantly.
                    </p>
                  </div>
                  <button 
                    onClick={() => {
                      setOrders([
                        {
                          id: "NEO-ORD-" + Math.floor(100000 + Math.random() * 900000),
                          asset: "NIFTY-50",
                          type: "BUY",
                          qty: 15,
                          price: 22430.2,
                          orderStyle: "MARKET",
                          status: "EXECUTED",
                          timestamp: new Date().toISOString()
                        },
                        ...orders
                      ]);
                    }}
                    className="px-4 py-2 border font-mono text-[10px] font-black text-[#f59e0b] border-[#f59e0b]/40 hover:bg-[#f59e0b]/10 uppercase rounded-xl transition whitespace-nowrap cursor-pointer"
                  >
                    Simulate Block Execution
                  </button>
                </div>

              </div>
            )}

            {/* VIEW 3: PORTFOLIO HOLDINGS */}
            {currentSidebarItem === "portfolio" && (
              <div className="animate-fade-in flex flex-col gap-6">
                
                <div className="border-b pb-4 border-[#1c2429] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <span className="font-mono text-[9px] font-black uppercase tracking-[0.25em] text-purple-400">Position Ledger Holdings</span>
                    <h2 className="text-2xl font-sans font-black uppercase tracking-tight text-white mt-1">
                      Portfolio Holdings & Allocated Margin Desk
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-[#718a93] uppercase font-black">Net Account Balance:</span>
                    <span className="text-xl font-mono font-black text-white bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-lg">
                      ₹{(currentUser.balance || 250000).toLocaleString('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Ledger summary */}
                  <div className="lg:col-span-2 p-6 rounded-2xl bg-[#0c1012] border border-[#1c2429] flex flex-col justify-between gap-6">
                    <div>
                      <h3 className="font-sans font-black text-sm text-white uppercase tracking-wider mb-4 leading-none">Active Ledger Allocations</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="p-4 rounded-xl bg-neutral-900/30 border border-[#23353e] flex flex-col justify-center">
                          <span className="text-[9px] font-mono text-neutral-400 block mb-1">FREE MARGIN CREDITS</span>
                          <span className="text-xl font-mono font-black text-white">
                            ₹{(currentUser.balance || 250000).toLocaleString('en-IN', { maximumFractionDigits: 1 })}
                          </span>
                          <span className="text-[8px] text-[#718a93] mt-1 font-mono uppercase">100% capacity</span>
                        </div>

                        <div className="p-4 rounded-xl bg-neutral-900/30 border border-[#23353e] flex flex-col justify-center">
                          <span className="text-[9px] font-mono text-neutral-400 block mb-1">UNREALIZED SESSION PNL</span>
                          <span className="text-xl font-mono font-black text-emerald-400">
                            +₹1,250.00
                          </span>
                          <span className="text-[8px] text-emerald-500 mt-1 font-mono uppercase">Avg +0.84% return</span>
                        </div>

                        <div className="p-4 rounded-xl bg-neutral-900/30 border border-[#23353e] flex flex-col justify-center">
                          <span className="text-[9px] font-mono text-neutral-400 block mb-1">COMMITTED LEVERAGE LOCKED</span>
                          <span className="text-xl font-mono font-black text-zinc-400">₹0.00</span>
                          <span className="text-[8px] text-zinc-500 mt-1 font-mono uppercase">0 locks active</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-neutral-900/20 text-[11px] leading-normal font-mono text-[#8fa2aa] border border-[#23353e]">
                      <p className="font-bold text-[#b49cf5] uppercase mb-1">PORTFOLIO COMPLIANCE REPORTING</p>
                      Leverage capability scales up to 5x on intraday spot commodities under final year B.Tech RL specifications. Realized returns and margin accounts are kept persistent on your secure sandbox node.
                    </div>
                  </div>

                  {/* Deposits Form Widget */}
                  <div className="p-6 rounded-2xl bg-[#0c1012] border border-[#1c2429] flex flex-col justify-between">
                    <div>
                      <h3 className="font-sans font-black text-sm text-white uppercase tracking-wider mb-4 leading-none">Credit Paper Balance</h3>
                      <p className="text-[10px] text-zinc-400 leading-normal mb-5 font-mono">
                        Instantly top-up mock equity credits to your active portfolio ledger balance.
                      </p>

                      <div className="mb-4">
                        <label className="block text-[8px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1">Deposit Size (₹)</label>
                        <input
                          type="number"
                          value={depositAmount}
                          onChange={(e) => setDepositAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                          className="w-full px-3 py-2 border rounded-lg font-mono font-bold text-xs bg-[#141c20] text-white border-[#27343a] focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        const updated = {
                          ...currentUser,
                          balance: currentUser.balance + depositAmount
                        };
                        setCurrentUser(updated);
                        localStorage.setItem("aitradex_current_user", JSON.stringify(updated));
                        alert(`₹${depositAmount.toLocaleString('en-IN')} successfully credited to your sandbox balance ledger!`);
                      }}
                      className="w-full py-2.5 bg-purple-500 hover:bg-purple-600 text-white font-black uppercase text-[10px] tracking-wider rounded-xl transition cursor-pointer"
                    >
                      Credit Balance Ledger
                    </button>
                  </div>

                </div>

                {/* Additional high fidelity bento item for active positions overview */}
                <div className="p-6 rounded-2xl bg-[#0c1012] border border-[#1c2429] flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                    <span className="font-sans font-black text-xs text-white uppercase tracking-wider">Derivatives Positions Status Summary</span>
                    <span className="font-mono text-[9px] text-[#718a93] uppercase font-black">Kotak Securities Handshake Dynamic Tracking</span>
                  </div>
                  <div className="text-zinc-500 text-[11px] font-mono py-10 text-center uppercase tracking-wider font-semibold">
                     Derivatives leverage placement is routed dynamically via the Watchlist. Navigate to Watchlist to submit orders or square-off margins in real-time.
                  </div>
                </div>

              </div>
            )}

            {/* VIEW 4: BROKER ACCOUNT CONFIGURATION */}
            {currentSidebarItem === "account" && (
              <div className="animate-fade-in flex flex-col gap-6">
                
                <div className="border-b pb-4 border-[#1c2429]">
                  <span className="font-mono text-[9px] font-black uppercase tracking-[0.25em] text-emerald-400">ENCRYPTED CONNECTIONS KEYCHAIN</span>
                  <h2 className="text-2xl font-sans font-black uppercase tracking-tight text-white mt-1">
                    Account Credentials
                  </h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Left Block: Profile card */}
                  <div className="p-6 rounded-2xl bg-[#0c1012] border border-[#1c2429] flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex items-center gap-3 border-b border-neutral-800 pb-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-orange-500/25 border border-orange-500/35 flex items-center justify-center font-mono text-lg font-black text-orange-400">
                          {currentUser.initials || "AR"}
                        </div>
                        <div>
                          <span className="text-[10px] font-mono text-orange-400 font-bold uppercase tracking-wider block leading-none">{currentUser.role || "RETAIL TRADER"}</span>
                          <h3 className="font-sans font-black text-lg text-white mt-1 uppercase leading-none">{currentUser.name || "Ashish Rajput"}</h3>
                          <span className="text-[10px] font-mono text-zinc-500 block mt-1">User ID: {currentUser.id || "FKX413"}</span>
                          {currentUser.phone && (
                            <span className="text-[10px] font-mono text-emerald-400 block mt-1 font-semibold">Phone Connected: {currentUser.phone}</span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-4 font-mono text-xs text-zinc-400">
                        <div>
                          <span className="block text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">Execution Node Location</span>
                          <p className="text-white font-bold">Local Sandboxed Trading Node Instance</p>
                          <p className="text-[11px] text-zinc-500 mt-0.5">Isolated Execution Network</p>
                        </div>

                        <div>
                          <span className="block text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">Portfolio Tier Level</span>
                          <p className="text-white font-bold">Autonomous Algo Trading Engine (Tier 1)</p>
                          <p className="text-[11px] text-zinc-500 mt-0.5">Direct Kotak Securities Neo API Handshake Layer</p>
                        </div>

                        <div>
                          <span className="block text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">Tunnel Handshake Session Status</span>
                          <div className="p-2.5 bg-orange-950/20 border border-orange-500/15 rounded-lg text-orange-400 text-[11px] flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-ping" />
                            <span>ECC Tunnel Session Secured via Local Keychain</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleLogoutClear}
                      className="w-full py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-black uppercase text-xs tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" /> Disconnect Local Terminal Session
                    </button>
                  </div>

                  {/* Right Block: Broker Authentication credentials brief setup info */}
                  <div className="p-6 rounded-2xl bg-[#0c1012] border border-[#1c2429] flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-4">
                        <h3 className="font-sans font-black text-sm text-white uppercase tracking-wider leading-none">Kotak Neo Keys & API Coupling</h3>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono font-black uppercase">
                          ACTIVE CONNECTOR
                        </span>
                      </div>

                      <p className="text-[11px] text-zinc-400 font-mono leading-relaxed mb-4">
                        We have embedded the entire live credentials handshake directly inside the Watchlist's Order Execution section. 
                        To load, save or re-verify Kotak Securities Neo Private credentials, please select:
                      </p>

                      <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-3 font-mono text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-500">Live Status:</span>
                          <span className="font-bold text-emerald-400 animate-pulse">CONNECTED</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-500">Sandbox API:</span>
                          <span className="font-bold text-amber-500">FIDELITY SIMULATION MATCHING</span>
                        </div>
                        <div className="flex items-center justify-between border-t border-neutral-800 pt-2.5 mt-1">
                          <span className="text-zinc-500">Registered Number:</span>
                          <span className="text-white font-semibold">999******9</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-500">Consumer Keyring:</span>
                          <span className="text-white font-semibold">*****fG2</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setCurrentSidebarItem("watchlist");
                        alert("Routing to Watchlist. Scroll to bottom 'Trading Desk Execution' panel to configure credentials!");
                      }}
                      className="w-full mt-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-black uppercase text-xs tracking-wider rounded-xl transition font-mono cursor-pointer animate-bounce"
                    >
                      Configure Kotak Credentials Link
                    </button>
                  </div>

                </div>

                <div className="mt-4 border-t border-neutral-800 pt-6">
                  <OpenPositions
                    positions={activePositions}
                    onExitPosition={handleSquareOffGlobal}
                    isDark={isDark}
                  />
                </div>

              </div>
            )}

          </main>

          {/* Minimal footer metadata credit blocks */}
          <footer className="mt-auto py-6 border-t border-[#1c2429] text-center text-[10px] opacity-45 font-mono">
            <p className="font-bold tracking-widest uppercase">AITradeX — Reinforcement Learning Based Autonomous Trading Platform</p>
            <p className="mt-1 opacity-60">Secured Ledger Sandbox Environment • All trades are fully simulated</p>
          </footer>

        </div>
      </div>
    )}
  </div>
  );
}
