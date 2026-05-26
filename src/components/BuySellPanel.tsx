import React, { useState, useEffect } from "react";
import { ArrowUpRight, ArrowDownRight, Radio, ShoppingCart, Check, X, ShieldAlert } from "lucide-react";

interface BuySellPanelProps {
  currentPrice: number;
  selectedAsset: string;
  isDark: boolean;
  onTradePlaced: (trade: any) => void;
  isRiskFrozen: boolean;
}

export default function BuySellPanel({
  currentPrice,
  selectedAsset,
  isDark,
  onTradePlaced,
  isRiskFrozen
}: BuySellPanelProps) {
  // Input states
  const [instrumentType, setInstrumentType] = useState<"EQUITY" | "INDEX" | "OPTION">("EQUITY");
  const [tickerSelect, setTickerSelect] = useState<string>("RELIANCE");
  const [customOptionSymbol, setCustomOptionSymbol] = useState<string>("NIFTY26MAY25000CE");
  const [tradeType, setTradeType] = useState<"BUY" | "SELL">("BUY");
  const [qty, setQty] = useState<number>(50);
  const [orderStyle, setOrderStyle] = useState<"MARKET" | "LIMIT">("MARKET");
  const [limitPrice, setLimitPrice] = useState<number>(Math.round(currentPrice * 100) / 100);

  // Confirmation state
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Sync pricing based on standard tickers
  useEffect(() => {
    if (orderStyle === "MARKET") {
      setLimitPrice(Math.round(currentPrice * 100) / 100);
    }
  }, [currentPrice, orderStyle]);

  // Adjust pre-defined tickers based on instrument type
  useEffect(() => {
    if (instrumentType === "EQUITY") {
      setTickerSelect(selectedAsset);
    } else if (instrumentType === "INDEX") {
      setTickerSelect("NIFTY-50");
    } else {
      setTickerSelect(customOptionSymbol);
    }
  }, [instrumentType, selectedAsset, customOptionSymbol]);

  const handleOrderInitiation = (side: "BUY" | "SELL") => {
    if (isRiskFrozen) {
      setFeedback("ERROR: Trading locked due to risk limit breach.");
      return;
    }
    setTradeType(side);
    setShowConfirm(true);
  };

  const executeOrder = async () => {
    setIsPlacing(true);
    setFeedback(null);

    const activeSymbol = instrumentType === "OPTION" ? customOptionSymbol : tickerSelect;
    const finalPrice = orderStyle === "MARKET" ? currentPrice : limitPrice;

    try {
      const response = await fetch("/api/zerodha/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exchange: instrumentType === "OPTION" ? "NFO" : "NSE",
          tradingsymbol: activeSymbol,
          transaction_type: tradeType,
          quantity: qty,
          order_type: orderStyle,
          price: finalPrice
        })
      });

      const data = await response.json();
      setIsPlacing(false);
      setShowConfirm(false);

      if (data.success && data.data && data.data.trade) {
        setFeedback(`SUCCESS: Zerodha Kite Connect filled order #${data.data.order_id}`);
        // Bubble UP to parent to refresh positions and trades
        onTradePlaced(data.data.trade);
      } else {
        setFeedback("Failed to route order: Broker handshake timeout.");
      }
    } catch (err: any) {
      setIsPlacing(false);
      setShowConfirm(false);
      setFeedback("Connection failed to Zerodha trading desks.");
    }

    // Auto-clear success message after 5 seconds
    setTimeout(() => {
      setFeedback(null);
    }, 5000);
  };

  const estimatedMargin = qty * (orderStyle === "MARKET" ? currentPrice : limitPrice);

  return (
    <div className={`p-5 border-2 rounded-xl transition-all h-full flex flex-col justify-between ${
      isDark 
        ? "bg-[#090d0f] border-neutral-850 text-neutral-200" 
        : "bg-white border-neutral-300 text-neutral-900 shadow-md"
    }`}>
      <div>
        <div className="flex items-center justify-between border-b border-neutral-850 pb-2 mb-4">
          <div className="flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
            <span className="font-mono text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">
              Kite Connect Hub (Live Desk)
            </span>
          </div>
          <span className="text-[10px] font-mono font-bold bg-[#cd3d3d]/10 text-[#f54343] border border-[#f54343]/20 px-1.5 py-0.5 rounded uppercase">
            Zerodha Active
          </span>
        </div>

        {feedback && (
          <div className={`mb-3.5 p-2 font-mono text-[10px] font-black uppercase text-center border rounded ${
            feedback.includes("SUCCESS")
              ? "bg-emerald-950/20 border-emerald-800 text-emerald-450"
              : "bg-red-950/20 border-red-800 text-red-400"
          }`}>
            {feedback}
          </div>
        )}

        <div className="flex flex-col gap-3 font-mono text-xs">
          {/* Instrument Category Toggle */}
          <div>
            <label className="block text-[9px] font-black uppercase tracking-wider text-neutral-500 mb-1">
              INSTRUMENT CATEGORY
            </label>
            <div className={`grid grid-cols-3 gap-0.5 border p-0.5 rounded-md ${isDark ? "border-neutral-800" : "border-neutral-300 bg-neutral-100"}`}>
              {(["EQUITY", "INDEX", "OPTION"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setInstrumentType(type)}
                  className={`py-1 text-[9px] font-black uppercase rounded transition-all cursor-pointer ${
                    instrumentType === type
                      ? isDark ? "bg-neutral-800 text-white" : "bg-neutral-900 text-white"
                      : "text-neutral-400 hover:text-current"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Symbol selection conditional view */}
          {instrumentType === "EQUITY" && (
            <div>
              <label className="block text-[9px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                EQUITY INSTRUMENT
              </label>
              <select
                value={tickerSelect}
                onChange={(e) => setTickerSelect(e.target.value)}
                className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 font-bold focus:outline-none"
              >
                <option value="RELIANCE">RELIANCE (Reliance Industries Ltd.)</option>
                <option value="TCS">TCS (Tata Consultancy Services)</option>
                <option value="BTC-USD">BTC-USD (Bitcoin Crypto Asset)</option>
                <option value="ETH-USD">ETH-USD (Ethereum Crypto Asset)</option>
                <option value="EUR-USD">EUR-USD (Euro Forex Pair)</option>
              </select>
            </div>
          )}

          {instrumentType === "INDEX" && (
            <div>
              <label className="block text-[9px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                INDEX TO TRADE
              </label>
              <select
                value={tickerSelect}
                onChange={(e) => setTickerSelect(e.target.value)}
                className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 font-bold focus:outline-none"
              >
                <option value="NIFTY-50">NIFTY-50 (Mifty National Index)</option>
                <option value="SENSEX">SENSEX-30 (BSE Sensex Index)</option>
              </select>
            </div>
          )}

          {instrumentType === "OPTION" && (
            <div className="flex flex-col gap-2">
              <div>
                <label className="block text-[9px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  DERIVATIVE OPTIONS TRADING SYMBOL
                </label>
                <input
                  type="text"
                  value={customOptionSymbol}
                  onChange={(e) => setCustomOptionSymbol(e.target.value.toUpperCase())}
                  className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 font-bold uppercase focus:outline-none"
                  placeholder="e.g. NIFTY26MAY25000CE"
                />
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setCustomOptionSymbol("NIFTY26MAY25000CE")}
                  className="px-2 py-1 text-[9px] bg-neutral-800 text-neutral-350 border border-neutral-750 hover:bg-neutral-750 rounded uppercase"
                >
                  NIFTY Call
                </button>
                <button
                  onClick={() => setCustomOptionSymbol("NIFTY26MAY25000PE")}
                  className="px-2 py-1 text-[9px] bg-neutral-800 text-neutral-350 border border-neutral-750 hover:bg-neutral-750 rounded uppercase"
                >
                  NIFTY Put
                </button>
              </div>
            </div>
          )}

          {/* Quantity & Order Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[9px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                QUANTITY (LOT)
              </label>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 font-bold text-center focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[9px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                ORDER TYPE
              </label>
              <select
                value={orderStyle}
                onChange={(e) => setOrderStyle(e.target.value as any)}
                className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 font-bold focus:outline-none"
              >
                <option value="MARKET">MARKET</option>
                <option value="LIMIT">LIMIT</option>
              </select>
            </div>
          </div>

          {/* Conditional limit pricing */}
          {orderStyle === "LIMIT" && (
            <div>
              <label className="block text-[9px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                LIMIT PRICE (INR)
              </label>
              <input
                type="number"
                step={0.05}
                value={limitPrice}
                onChange={(e) => setLimitPrice(Number(e.target.value))}
                className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 font-bold focus:outline-none"
              />
            </div>
          )}

          {/* estimated margin */}
          <div className={`p-4 border rounded-md text-center mt-2 ${
            isDark ? "bg-[#04080a] border-neutral-850 text-neutral-400" : "bg-neutral-50 border-neutral-200"
          }`}>
            <span className="text-[10px] uppercase block mb-0.5 opacity-60 font-black">ESTIMATED CAPITAL:</span>
            <span className="text-sm font-black text-current">
              ₹{estimatedMargin.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-5">
        <button
          onClick={() => handleOrderInitiation("BUY")}
          disabled={isRiskFrozen}
          className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 font-black tracking-widest text-[#0c0c0c]/10 text-white font-mono uppercase text-xs py-3 rounded-lg flex items-center justify-center gap-1 text-center cursor-pointer shadow-lg"
        >
          <ArrowUpRight className="w-4 h-4 shrink-0" />
          KITE BUY
        </button>
        <button
          onClick={() => handleOrderInitiation("SELL")}
          disabled={isRiskFrozen}
          className="bg-rose-500 hover:bg-rose-600 disabled:opacity-40 font-black tracking-widest text-white font-mono uppercase text-xs py-3 rounded-lg flex items-center justify-center gap-1 text-center cursor-pointer shadow-lg"
        >
          <ArrowDownRight className="w-4 h-4 shrink-0" />
          KITE SELL
        </button>
      </div>

      {/* Real-time Confirmation Popup Overlay */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className={`max-w-md w-full p-6 border-2 rounded-xl shadow-2xl font-mono text-xs ${
            isDark ? "bg-[#090d0f] border-orange-550 text-neutral-200" : "bg-white border-neutral-900 text-neutral-900"
          }`}>
            <div className="flex items-center gap-2 border-b border-neutral-800 pb-3 mb-4">
              <ShieldAlert className="w-5 h-5 text-amber-500" />
              <div className="font-black text-sm uppercase tracking-wide">
                Zerodha Kite Order Confirmation
              </div>
            </div>

            <div className="py-4 space-y-3">
              <p className="text-neutral-400">Please confirm your trade execution detail prior to sending to exchange order books:</p>
              
              <div className={`p-4 border font-mono rounded ${
                isDark ? "bg-black/40 border-neutral-800" : "bg-neutral-50 border-neutral-300"
              }`}>
                <div className="grid grid-cols-2 gap-y-2">
                  <span className="opacity-60 uppercase font-black text-[9px]">ACTION SIDE</span>
                  <span className={`font-black uppercase text-right ${tradeType === "BUY" ? "text-emerald-400" : "text-rose-500"}`}>
                    {tradeType} (Exchange Entry)
                  </span>

                  <span className="opacity-60 uppercase font-black text-[9px]">TRADING SYMBOL</span>
                  <span className="font-bold text-right text-current">
                    {instrumentType === "OPTION" ? customOptionSymbol : tickerSelect}
                  </span>

                  <span className="opacity-60 uppercase font-black text-[9px]">LOT QUANTITY</span>
                  <span className="font-bold text-right">{qty} Units</span>

                  <span className="opacity-60 uppercase font-black text-[9px]">ORDER TYPE</span>
                  <span className="font-bold text-right uppercase text-amber-500">{orderStyle}</span>

                  <span className="opacity-60 uppercase font-black text-[9px]">TRIGGER VALUE</span>
                  <span className="font-bold text-right">
                    ₹{(orderStyle === "MARKET" ? currentPrice : limitPrice).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-4">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded uppercase font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={executeOrder}
                disabled={isPlacing}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 font-black text-white rounded uppercase flex items-center gap-1 cursor-pointer shadow"
              >
                {isPlacing ? "Processing..." : "Confirm & Send"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
