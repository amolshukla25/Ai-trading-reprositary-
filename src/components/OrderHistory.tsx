import React from "react";
import { Trash2, History, Database, TrendingUp } from "lucide-react";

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

interface OrderHistoryProps {
  trades: TradeRecord[];
  onClearHistory?: () => void;
  isDark: boolean;
}

export default function OrderHistory({
  trades,
  onClearHistory,
  isDark
}: OrderHistoryProps) {
  const totalRealizedPnl = trades.reduce((sum, t) => sum + (t.pnl || 0), 0);

  return (
    <div className={`p-5 border-2 rounded-xl transition-all ${
      isDark 
        ? "bg-[#090d0f] border-neutral-850 text-neutral-200" 
        : "bg-white border-neutral-300 text-neutral-900 shadow-md"
    }`}>
      <div className="flex items-center justify-between border-b border-neutral-850 pb-2 mb-4">
        <div className="flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5 text-[#3b82f6]" />
          <span className="font-mono text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">
            PostgreSQL Trade History logs
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-neutral-500 font-mono flex items-center gap-1">
            Realized Net: 
            <span className={`font-black ${totalRealizedPnl >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
              ₹{totalRealizedPnl.toLocaleString()}
            </span>
          </span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-neutral-800/40">
        <table className="w-full text-left font-mono text-xs">
          <thead>
            <tr className={`opacity-80 text-[10px] font-black uppercase border-b border-neutral-800/60 ${
              isDark ? "bg-[#04080a]" : "bg-neutral-100"
            }`}>
              <th className="p-3">Trade ID</th>
              <th className="p-3">Symbol</th>
              <th className="p-3 text-center">Side</th>
              <th className="p-3 text-right">Qty</th>
              <th className="p-3 text-right">Entry (₹)</th>
              <th className="p-3 text-right">Exit (₹)</th>
              <th className="p-3 text-right">Realized PnL</th>
              <th className="p-3 text-center">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-850">
            {trades.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-6 text-center text-xs opacity-50 font-black tracking-wide uppercase text-neutral-500">
                  No trade logs in persistent PostgreSQL table. Start executing orders.
                </td>
              </tr>
            ) : (
              trades.map((trade) => {
                const isBuy = trade.side === "BUY";
                const isExitSet = trade.exit_price !== undefined && trade.exit_price !== null;
                return (
                  <tr key={trade.trade_id} className="hover:bg-neutral-500/5 transition">
                    {/* Trade ID */}
                    <td className="p-3 font-semibold text-neutral-500">{trade.trade_id}</td>
                    
                    {/* Symbol */}
                    <td className="p-3 font-black text-current">{trade.symbol}</td>
                    
                    {/* Side */}
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded ${
                        isBuy ? "bg-emerald-550/10 text-emerald-400" : "bg-rose-550/10 text-rose-500"
                      }`}>
                        {trade.side}
                      </span>
                    </td>

                    {/* Qty */}
                    <td className="p-3 text-right font-medium">{trade.qty}</td>

                    {/* Entry Price */}
                    <td className="p-3 text-right">₹{trade.entry_price.toFixed(2)}</td>

                    {/* Exit Price */}
                    <td className="p-3 text-right text-neutral-400">
                      {isExitSet ? `₹${Number(trade.exit_price).toFixed(2)}` : "—"}
                    </td>

                    {/* Realized PnL */}
                    <td className={`p-3 text-right font-black ${
                      trade.pnl >= 0 ? "text-emerald-500" : "text-rose-500"
                    }`}>
                      {trade.pnl > 0 ? "+" : ""}₹{trade.pnl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>

                    {/* Timestamp */}
                    <td className="p-3 text-center text-[10px] text-neutral-500">
                      {new Date(trade.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
