import React from "react";
import { TradePosition } from "../types";
import { ArrowUpRight, ArrowDownRight, Radio, LogOut } from "lucide-react";

interface OpenPositionsProps {
  positions: TradePosition[];
  onExitPosition: (posId: string) => void;
  isDark: boolean;
}

export default function OpenPositions({
  positions,
  onExitPosition,
  isDark
}: OpenPositionsProps) {
  return (
    <div className={`p-5 border-2 rounded-xl transition-all ${
      isDark 
        ? "bg-[#090d0f] border-neutral-850 text-neutral-200" 
        : "bg-white border-neutral-300 text-neutral-900 shadow-md"
    }`}>
      <div className="flex items-center justify-between border-b border-neutral-850 pb-2 mb-4">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span className="font-mono text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">
            Open Positions ledger ({positions.length})
          </span>
        </div>
        <span className="font-mono text-[9px] text-neutral-500 font-bold uppercase">
          Live tick synced
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-neutral-800/40">
        <table className="w-full text-left font-mono text-xs">
          <thead>
            <tr className={`opacity-80 text-[10px] font-black uppercase border-b border-neutral-800/60 ${
              isDark ? "bg-[#04080a]" : "bg-neutral-100"
            }`}>
              <th className="p-3">Symbol</th>
              <th className="p-3 text-center">Side</th>
              <th className="p-3 text-right">Qty</th>
              <th className="p-3 text-right">Entry</th>
              <th className="p-3 text-right">LTP (Last price)</th>
              <th className="p-3 text-right">P&L</th>
              <th className="p-3 text-center">Exit Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-850">
            {positions.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-xs opacity-50 font-black tracking-wide uppercase text-neutral-500 bg-neutral-950/10">
                  Zero active positions. Route high-velocity orders via the dashboard panel.
                </td>
              </tr>
            ) : (
              positions.map((pos) => {
                const isBuy = pos.type === "BUY";
                return (
                  <tr key={pos.id} className="hover:bg-neutral-500/5 transition">
                    {/* Symbol */}
                    <td className="p-3 font-black text-current">{pos.asset}</td>
                    
                    {/* Side/Direction */}
                    <td className="p-3 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[9px] font-black uppercase rounded ${
                        isBuy 
                          ? "bg-emerald-500/25 border border-emerald-500/40 text-emerald-450" 
                          : "bg-rose-500/25 border border-rose-500/40 text-rose-500"
                      }`}>
                        {isBuy ? (
                          <>
                            <ArrowUpRight className="w-3 h-3 text-emerald-450 inline" />
                            BUY
                          </>
                        ) : (
                          <>
                            <ArrowDownRight className="w-3 h-3 text-rose-550 inline" />
                            SELL
                          </>
                        )}
                      </span>
                    </td>

                    {/* Qty */}
                    <td className="p-3 text-right font-bold text-current">{pos.qty}</td>

                    {/* Entry price */}
                    <td className="p-3 text-right text-neutral-400">
                      ₹{pos.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>

                    {/* LTP (Last Traded Price) */}
                    <td className="p-3 text-right font-medium text-current animate-pulse">
                      ₹{pos.currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>

                    {/* P&L */}
                    <td className={`p-3 text-right font-black text-xs ${
                      pos.pnl >= 0 ? "text-emerald-500" : "text-rose-500"
                    }`}>
                      {pos.pnl >= 0 ? "+" : ""}₹{pos.pnl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>

                    {/* Exit/Square Off */}
                    <td className="p-3 text-center">
                      <button
                        onClick={() => onExitPosition(pos.id)}
                        className="bg-rose-500 hover:bg-rose-600 font-bold uppercase text-[9px] tracking-wider text-white px-3 py-1.5 rounded flex items-center gap-1.5 mx-auto cursor-pointer shadow transition"
                      >
                        <LogOut className="w-3 h-3" />
                        EXIT
                      </button>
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
