import React, { useState, useEffect } from "react";
import { 
  ArrowDownLeft, 
  ArrowUpRight, 
  Coins, 
  Download, 
  Upload, 
  Clock, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldCheck 
} from "lucide-react";

interface LedgerEntry {
  id: string;
  type: "DEPOSIT" | "WITHDRAWAL" | "PROFIT" | "LOSS";
  description: string;
  amount: number;
  timestamp: string;
  status: "COMPLETED" | "SETTLED" | "PENDING";
}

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

interface AccountLedgerProps {
  isDark: boolean;
  currentUser: any;
  setCurrentUser: (user: any) => void;
}

export default function AccountLedger({
  isDark,
  currentUser,
  setCurrentUser
}: AccountLedgerProps) {
  // 1. Transaction Entries with LocalStorage Persistence
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>(() => {
    const saved = localStorage.getItem("aitradex_ledger_entries");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    // Default initial transactions list
    const initialDate = new Date();
    initialDate.setDate(initialDate.getDate() - 1);
    return [
      {
        id: "TX-90184",
        type: "DEPOSIT",
        description: "Initial Sandbox Allocation",
        amount: 250000,
        timestamp: initialDate.toISOString(),
        status: "COMPLETED"
      }
    ];
  });

  // 2. State for incoming API trade logs (for Realized Session Profits)
  const [apiTrades, setApiTrades] = useState<TradeRecord[]>([]);
  const [isLoadingTrades, setIsLoadingTrades] = useState(false);

  // 3. Form input states for deposit/withdrawal actions
  const [depositValue, setDepositValue] = useState<string>("50000");
  const [withdrawalValue, setWithdrawalValue] = useState<string>("25000");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch real-time trades from our central API
  const fetchRealizedTrades = async () => {
    setIsLoadingTrades(true);
    try {
      const res = await fetch("/api/trades");
      const data = await res.json();
      if (data.success && data.trades) {
        setApiTrades(data.trades);
      }
    } catch (err) {
      console.error("Failed to load historical trades for ledger:", err);
    } finally {
      setIsLoadingTrades(false);
    }
  };

  useEffect(() => {
    fetchRealizedTrades();
  }, []);

  // Sync state to local storage when ledgerEntries change
  useEffect(() => {
    localStorage.setItem("aitradex_ledger_entries", JSON.stringify(ledgerEntries));
  }, [ledgerEntries]);

  // Calculations
  const totalDeposits = React.useMemo(() => {
    return ledgerEntries
      .filter((entry) => entry.type === "DEPOSIT")
      .reduce((sum, entry) => sum + entry.amount, 0);
  }, [ledgerEntries]);

  const totalWithdrawals = React.useMemo(() => {
    return ledgerEntries
      .filter((entry) => entry.type === "WITHDRAWAL")
      .reduce((sum, entry) => sum + entry.amount, 0);
  }, [ledgerEntries]);

  // Compute session trade profits from executed close orders
  const realizedSessionProfits = React.useMemo(() => {
    return apiTrades
      .filter((t) => t.exit_price !== null && t.exit_price !== undefined)
      .reduce((sum, t) => sum + (t.pnl || 0), 0);
  }, [apiTrades]);

  // Compute calculated balance from ledger transactions + realized trades
  const currentCalculatedBalance = React.useMemo(() => {
    return totalDeposits - totalWithdrawals + realizedSessionProfits;
  }, [totalDeposits, totalWithdrawals, realizedSessionProfits]);

  // Sync the system currentUser balance state if it drifts from calculated balance
  useEffect(() => {
    if (Math.abs((currentUser.balance || 0) - currentCalculatedBalance) > 0.01) {
      const updated = {
        ...currentUser,
        balance: Math.max(0, currentCalculatedBalance)
      };
      setCurrentUser(updated);
      localStorage.setItem("aitradex_current_user", JSON.stringify(updated));
    }
  }, [currentCalculatedBalance, currentUser, setCurrentUser]);

  // Handle Manual Deposits
  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    const amount = parseFloat(depositValue);
    if (isNaN(amount) || amount <= 0) {
      setErrorMsg("Please enter a valid deposit amount.");
      return;
    }

    const txId = "TX-" + Math.floor(10000 + Math.random() * 90000);
    const newEntry: LedgerEntry = {
      id: txId,
      type: "DEPOSIT",
      description: "Credit top-up sandbox allocation",
      amount,
      timestamp: new Date().toISOString(),
      status: "COMPLETED"
    };

    setLedgerEntries((prev) => [newEntry, ...prev]);
    setSuccessMsg(`₹${amount.toLocaleString('en-IN')} successfully credited to your sandbox portfolio balance.`);
    setDepositValue("50000");

    setTimeout(() => setSuccessMsg(null), 5000);
  };

  // Handle Manual Withdrawals
  const handleWithdrawalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    const amount = parseFloat(withdrawalValue);
    if (isNaN(amount) || amount <= 0) {
      setErrorMsg("Please enter a valid withdrawal amount.");
      return;
    }

    // Direct check against current calculated availability
    if (amount > currentCalculatedBalance) {
      setErrorMsg(`Insufficient funds. Your ledger balance of ₹${currentCalculatedBalance.toLocaleString('en-IN')} is lower than ₹${amount.toLocaleString('en-IN')}`);
      return;
    }

    const txId = "TX-" + Math.floor(10000 + Math.random() * 90000);
    const newEntry: LedgerEntry = {
      id: txId,
      type: "WITHDRAWAL",
      description: "Mock electronic bank payout",
      amount,
      timestamp: new Date().toISOString(),
      status: "COMPLETED"
    };

    setLedgerEntries((prev) => [newEntry, ...prev]);
    setSuccessMsg(`Payout request of ₹${amount.toLocaleString('en-IN')} has been simulated and cleared.`);
    setWithdrawalValue("25000");

    setTimeout(() => setSuccessMsg(null), 5000);
  };

  // Compile full unified logs for displaying (API Realized Trades + Deposits/Withdrawals)
  const unifiedHistory = React.useMemo(() => {
    const manualTxs = ledgerEntries.map(e => ({
      id: e.id,
      type: e.type,
      description: e.description,
      amount: e.type === "DEPOSIT" ? e.amount : -e.amount,
      timestamp: e.timestamp,
      status: e.status
    }));

    const tradeTxs = apiTrades
      .filter((t) => t.exit_price !== null && t.exit_price !== undefined)
      .map(t => ({
        id: `TX-${t.trade_id.replace("TRD-", "")}`,
        type: t.pnl >= 0 ? "PROFIT" : "LOSS",
        description: `Closed Trade profit: ${t.symbol} x${t.qty}`,
        amount: t.pnl,
        timestamp: t.timestamp,
        status: "SETTLED" as const
      }));

    const combined = [...manualTxs, ...tradeTxs];
    combined.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return combined;
  }, [ledgerEntries, apiTrades]);

  return (
    <div className="space-y-6">
      
      {/* 4-BENTO KPI METRIC CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Deposits Card */}
        <div className={`p-5 border-2 rounded-xl flex items-center justify-between ${
          isDark 
            ? "bg-[#090d0f] border-neutral-850 text-neutral-100" 
            : "bg-white border-neutral-300 text-neutral-900 shadow-md"
        }`}>
          <div>
            <span className="text-[10px] font-mono font-black uppercase tracking-wider text-zinc-500 block leading-tight">
              Total Deposits
            </span>
            <span className="text-xl font-mono font-black mt-2 block tracking-tight">
              ₹{totalDeposits.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] font-mono opacity-50 block mt-1 uppercase">Allocated sandbox cash</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <Download className="w-5 h-5" />
          </div>
        </div>

        {/* Total Withdrawals Card */}
        <div className={`p-5 border-2 rounded-xl flex items-center justify-between ${
          isDark 
            ? "bg-[#090d0f] border-neutral-850 text-neutral-100" 
            : "bg-white border-neutral-300 text-neutral-900 shadow-md"
        }`}>
          <div>
            <span className="text-[10px] font-mono font-black uppercase tracking-wider text-zinc-500 block leading-tight">
              Total Withdrawals
            </span>
            <span className="text-xl font-mono font-black mt-2 block tracking-tight">
              ₹{totalWithdrawals.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] font-mono opacity-50 block mt-1 uppercase">Settled electronic transfer</span>
          </div>
          <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400">
            <Upload className="w-5 h-5" />
          </div>
        </div>

        {/* Realized Profits Card */}
        <div className={`p-5 border-2 rounded-xl flex items-center justify-between ${
          isDark 
            ? "bg-[#090d0f] border-neutral-850 text-neutral-100" 
            : "bg-white border-neutral-300 text-neutral-900 shadow-md"
        }`}>
          <div>
            <span className="text-[10px] font-mono font-black uppercase tracking-wider text-zinc-500 block leading-tight">
              Realized Session P&L
            </span>
            <span className={`text-xl font-mono font-black mt-2 block tracking-tight ${
              realizedSessionProfits >= 0 ? "text-emerald-500" : "text-rose-500"
            }`}>
              {realizedSessionProfits >= 0 ? "+" : ""}
              ₹{realizedSessionProfits.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] font-mono opacity-50 block mt-1 uppercase">From Kite Close Orders</span>
          </div>
          <div className={`p-3 rounded-xl ${
            realizedSessionProfits >= 0 
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
              : "bg-rose-500/10 border-rose-500/20 text-rose-500"
          }`}>
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Net Account Balance Card */}
        <div className={`p-5 border-2 rounded-xl flex items-center justify-between ${
          isDark 
            ? "bg-[#090d0f] border-emerald-900/40 text-neutral-100" 
            : "bg-[#f4fbf7] border-emerald-200 text-emerald-950 shadow-md"
        }`}>
          <div>
            <span className="text-[10px] font-mono font-black uppercase tracking-wider text-emerald-500 block leading-tight">
              Active Margin Capital
            </span>
            <span className="text-2xl font-mono font-black mt-1.5 block tracking-tight text-white dark:text-emerald-350">
              ₹{currentCalculatedBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] font-mono text-emerald-600 block mt-1 uppercase font-bold">Available trading margin</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <Coins className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* TRANSACTION OVERLAYS: FEEDBACK MESSAGE POPUPS */}
      {successMsg && (
        <div className="p-3.5 bg-emerald-950/20 border border-emerald-800 rounded-xl text-emerald-450 font-mono text-xs flex items-center gap-2 animate-feed-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-rose-950/20 border border-rose-800 rounded-xl text-rose-400 font-mono text-xs flex items-center gap-2 animate-feed-in">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TWO-COLUMN LAYOUT: QUICK TRANSACTION FORMS, UNIFIED TRANSACTION HISTORY LEDGER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: FORMS TO UPDATE LEDGER */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className={`p-5 border-2 rounded-xl ${
            isDark ? "bg-[#0c1012] border-neutral-850" : "bg-white border-neutral-300"
          }`}>
            <h4 className="font-sans font-black text-xs text-white uppercase tracking-wider border-b border-neutral-800 pb-2 mb-4">
              Add Sandbox Funds (Deposit)
            </h4>
            <form onSubmit={handleDepositSubmit} className="space-y-4">
              <div>
                <label className="block text-[9px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">
                  Amount to Deposit (INR ₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs font-mono font-semibold text-zinc-500">₹</span>
                  <input
                    type="number"
                    min="1"
                    step="100"
                    value={depositValue}
                    onChange={(e) => setDepositValue(e.target.value)}
                    className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 pl-7 text-xs font-bold focus:outline-none rounded font-mono"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-purple-500 hover:bg-purple-600 text-white font-mono font-black uppercase text-[10px] tracking-wider rounded transition cursor-pointer"
              >
                Simulate Deposit
              </button>
            </form>
          </div>

          <div className={`p-5 border-2 rounded-xl ${
            isDark ? "bg-[#0c1012] border-neutral-850" : "bg-white border-neutral-300"
          }`}>
            <h4 className="font-sans font-black text-xs text-white uppercase tracking-wider border-b border-neutral-800 pb-2 mb-4">
              Withdraw Funds (Payout)
            </h4>
            <form onSubmit={handleWithdrawalSubmit} className="space-y-4">
              <div>
                <label className="block text-[9px] font-mono font-bold uppercase tracking-widest text-[#718a93] mb-1.5">
                  Amount to Withdraw (INR ₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs font-mono font-semibold text-zinc-500">₹</span>
                  <input
                    type="number"
                    min="1"
                    step="100"
                    value={withdrawalValue}
                    onChange={(e) => setWithdrawalValue(e.target.value)}
                    className="w-full bg-white dark:bg-[#111] border border-neutral-700/30 p-2 pl-7 text-xs font-bold focus:outline-none rounded font-mono"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white font-mono font-black uppercase text-[10px] tracking-wider rounded transition cursor-pointer"
              >
                Simulate Withdrawal
              </button>
            </form>
          </div>

        </div>

        {/* RIGHT COLUMN: CORE UNIFIED LEDGER TRANSACTION HISTORY TABLE */}
        <div className="lg:col-span-8">
          <div className={`p-5 border-2 rounded-xl ${
            isDark ? "bg-[#0c1012] border-neutral-850 text-neutral-200" : "bg-white border-neutral-300 text-neutral-900"
          }`}>
            <div className="flex items-center justify-between border-b border-neutral-800 pb-2 mb-4">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-zinc-500" />
                <span className="font-sans font-black text-xs text-white uppercase tracking-wider">
                  Live Ledger Transaction Logs
                </span>
              </div>
              <button 
                onClick={fetchRealizedTrades}
                className="text-[9px] font-mono font-black tracking-widest text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded bg-emerald-500/5 hover:bg-emerald-500/10 cursor-pointer uppercase inline-flex items-center gap-1"
              >
                Refresh Trade PNL Ledger
              </button>
            </div>

            <div className="overflow-x-auto rounded-lg border border-neutral-800/40">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className={`opacity-85 text-[10px] font-black uppercase border-b border-neutral-800/60 ${
                    isDark ? "bg-[#04080a]" : "bg-neutral-100"
                  }`}>
                    <th className="p-3">Reference TXID</th>
                    <th className="p-3">Description</th>
                    <th className="p-3 text-center">Type</th>
                    <th className="p-3 text-right">Credit / Debit (₹)</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3 text-center">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-850">
                  {unifiedHistory.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-xs opacity-50 font-black tracking-wide uppercase text-neutral-500">
                        No transactions registered on the current node.
                      </td>
                    </tr>
                  ) : (
                    unifiedHistory.map((entry) => {
                      const isCredit = entry.type === "DEPOSIT" || entry.type === "PROFIT";
                      return (
                        <tr key={entry.id} className="hover:bg-neutral-500/5 transition">
                          {/* ID */}
                          <td className="p-3 font-semibold text-neutral-500 text-[10px]">{entry.id}</td>
                          
                          {/* Description */}
                          <td className="p-3 font-medium text-current text-[11px] max-w-[200px] truncate">{entry.description}</td>
                          
                          {/* Type Flag */}
                          <td className="p-3 text-center">
                            <span className={`inline-block px-1.5 py-0.5 text-[8px] font-black tracking-wider uppercase rounded ${
                              entry.type === "DEPOSIT"
                                ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                                : entry.type === "WITHDRAWAL"
                                ? "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                                : entry.type === "PROFIT"
                                ? "bg-emerald-500/10 text-emerald-450 border border-emerald-500/20"
                                : "bg-rose-500/10 text-rose-450 border border-rose-500/20"
                            }`}>
                              {entry.type}
                            </span>
                          </td>

                          {/* Amount */}
                          <td className={`p-3 text-right font-black ${
                            isCredit ? "text-emerald-500" : "text-rose-500"
                          }`}>
                            {isCredit ? "+" : "-"}₹{Math.abs(entry.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>

                          {/* Status */}
                          <td className="p-3 text-center">
                            <span className={`px-1.5 py-0.2 rounded text-[7px] font-black uppercase inline-flex items-center gap-0.5 ${
                              entry.status === "COMPLETED" || entry.status === "SETTLED"
                                ? "bg-emerald-950/20 text-emerald-400 border border-emerald-500/20"
                                : "bg-zinc-800 text-zinc-400"
                            }`}>
                              <span className="w-1 h-1 rounded-full bg-emerald-400 inline-block"></span>
                              {entry.status}
                            </span>
                          </td>

                          {/* Timestamp */}
                          <td className="p-3 text-center text-[10px] text-zinc-500">
                            {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(entry.timestamp).toLocaleDateString([], { month: '2-digit', day: '2-digit' })}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
