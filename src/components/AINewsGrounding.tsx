import React, { useState, useEffect } from "react";
import { 
  Newspaper, 
  ExternalLink, 
  RefreshCw, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Zap,
  Globe,
  Filter
} from "lucide-react";

interface Article {
  title: string;
  summary: string;
  source: string;
  timestamp: string;
  sentiment: "BULLISH" | "BEARISH" | "NEUTRAL" | string;
  impactScore: number;
}

interface GroundingSource {
  title: string;
  uri: string;
}

interface AINewsGroundingProps {
  selectedAsset: string;
  isDark: boolean;
}

export const AINewsGrounding: React.FC<AINewsGroundingProps> = ({ selectedAsset, isDark }) => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [groundingSources, setGroundingSources] = useState<GroundingSource[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [filterText, setFilterText] = useState<string>("");
  const [activeSentimentFilter, setActiveSentimentFilter] = useState<string>("ALL");
  const [isSimulated, setIsSimulated] = useState<boolean>(false);

  const fetchNews = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/gemini/news-feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticker: selectedAsset }),
      });
      if (!res.ok) {
        throw new Error("HTTP connection error while loading news headlines.");
      }
      const data = await res.json();
      setArticles(data.articles || []);
      setGroundingSources(data.groundingSources || []);
      setIsSimulated(!!data.simulated);
    } catch (err: any) {
      console.error("Failed to load search grounded news:", err);
      setError(err.message || "Failed to load real-time intelligence feeds.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [selectedAsset]);

  // Filter logic
  const filteredArticles = articles.filter(art => {
    const matchesText = 
      art.title.toLowerCase().includes(filterText.toLowerCase()) || 
      art.summary.toLowerCase().includes(filterText.toLowerCase()) ||
      art.source.toLowerCase().includes(filterText.toLowerCase());
    
    if (activeSentimentFilter === "ALL") return matchesText;
    return matchesText && art.sentiment.toUpperCase() === activeSentimentFilter.toUpperCase();
  });

  // Calculate quick metrics
  const bullishCount = articles.filter(a => a.sentiment === "BULLISH").length;
  const bearishCount = articles.filter(a => a.sentiment === "BEARISH").length;
  const meanImpact = articles.length 
    ? Math.round((articles.reduce((acc, current) => acc + current.impactScore, 0) / articles.length) * 10) / 10
    : 0;

  return (
    <div 
      className={`p-6 border-2 transition-all duration-300 relative overflow-hidden`}
      style={{ 
        borderRadius: "16px",
        borderColor: isDark ? "#1d272b" : "#e5e7eb",
        backgroundColor: isDark ? "#0c1012" : "#ffffff",
        color: isDark ? "#cfd9df" : "#1f2937"
      }}
      id="grounded-ai-financial-news-feed"
    >
      {/* Decorative pulse for terminal atmosphere */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-accent)] opacity-2 blur-[60px] pointer-events-none rounded-full"></div>

      {/* Header section with loading indicator & refresh control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#253238]/50 pb-4 mb-5 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span 
              className="font-mono text-[9px] font-black uppercase tracking-[0.2em] flex items-center gap-1"
              style={{ color: isSimulated ? "#f59e0b" : "var(--color-accent)" }}
            >
              <span 
                className="w-1.5 h-1.5 rounded-full animate-pulse inline-block"
                style={{ backgroundColor: isSimulated ? "#f59e0b" : "var(--color-accent)" }}
              ></span>
              {isSimulated ? "Google Search Grounding: Simulation Sandbox Active (API Limit Fallback)" : "Google Search Grounding Engine Active"}
            </span>
          </div>
          <h3 className="text-base font-black uppercase tracking-tight text-white flex items-center gap-2 mt-0.5" style={{ color: isDark ? "#ffffff" : "#111827" }}>
            <Newspaper className="w-4 h-4 text-[var(--color-accent)]" /> News Intelligence Feed
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {articles.length > 0 && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-neutral-400">
              {articles.length} Intel Anchors
            </span>
          )}
          <button
            onClick={fetchNews}
            disabled={loading}
            className="p-1 px-3 rounded text-[10px] font-mono font-black uppercase tracking-wider transition bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Asset indicator & Quick Sentiment Overview */}
      {!error && !loading && articles.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5 p-3 rounded-lg bg-black/20 border border-[#1b2529]">
          <div className="flex flex-col justify-center">
            <span className="text-[9px] font-mono uppercase tracking-widest text-[#718a93]">Target Coordinate</span>
            <span className="text-sm font-black text-white uppercase font-sans flex items-center gap-1.5 mt-0.5" style={{ color: isDark ? "#ffffff" : "#111827" }}>
              <span className="px-1.5 py-0.5 rounded bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/20 text-[var(--color-accent)] font-mono text-xs font-bold leading-none uppercase">
                {selectedAsset}
              </span>
              Intel Report
            </span>
          </div>
          
          <div className="flex flex-col justify-center border-t sm:border-t-0 sm:border-l border-[#1d272b] sm:pl-4 py-2 sm:py-0">
            <span className="text-[9px] font-mono uppercase tracking-widest text-[#718a93]">Sentiment Balance</span>
            <div className="flex items-center gap-2.5 mt-1">
              <span className="text-xs font-extrabold flex items-center gap-1 text-emerald-400">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> {bullishCount} Bullish
              </span>
              <span className="text-xs font-extrabold flex items-center gap-1 text-rose-400">
                <TrendingDown className="w-3.5 h-3.5 text-rose-400" /> {bearishCount} Bearish
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-center border-t sm:border-t-0 sm:border-l border-[#1d272b] sm:pl-4">
            <span className="text-[9px] font-mono uppercase tracking-widest text-[#718a93]">Price Impact Potential</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-base font-black text-amber-400 font-mono">
                {meanImpact} <span className="text-[10px] text-zinc-500 font-normal">/ 10</span>
              </span>
              <div className="flex h-1.5 w-16 bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="bg-amber-500 rounded-full transition-all duration-500" 
                  style={{ width: `${(meanImpact / 10) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FILTER BUTTONS & FORM INPUT */}
      {!error && !loading && articles.length > 0 && (
        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500">
              <Filter className="w-3.5 h-3.5" />
            </span>
            <input
              type="text"
              placeholder="Filter headlines or agencies..."
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border font-sans text-xs bg-black/40 text-white border-[#27343a] focus:outline-none focus:border-[var(--color-accent)] placeholder:text-zinc-600"
            />
          </div>

          <div className="flex gap-1 bg-black/50 p-1 rounded-lg border border-[#27343a]">
            {["ALL", "BULLISH", "BEARISH", "NEUTRAL"].map((sent) => (
              <button
                key={sent}
                onClick={() => setActiveSentimentFilter(sent)}
                className={`px-2.5 py-1 rounded font-mono text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                  activeSentimentFilter === sent
                    ? "bg-[var(--color-accent)] text-black"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {sent}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Body Area */}
      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
          <div className="w-8 h-8 rounded-full border-2 border-[var(--color-accent)]/10 border-t-[var(--color-accent)] animate-spin"></div>
          <div>
            <p className="text-xs font-mono font-bold text-white uppercase tracking-wider">Grounding Search Query...</p>
            <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Fetching genuine high-frequency web signals for ticker {selectedAsset}</p>
          </div>
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-400 text-xs flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
          <div className="space-y-1">
            <p className="font-bold uppercase font-mono tracking-wider text-rose-500">Retrieval Fault</p>
            <p className="font-mono text-[11px] leading-relaxed">{error}</p>
            <button 
              onClick={fetchNews}
              className="text-white hover:underline text-[10px] font-mono uppercase tracking-wide font-black block mt-2 cursor-pointer"
            >
              Retry Handshake
            </button>
          </div>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="p-8 rounded-xl border border-[#1d272b] bg-black/10 text-center text-zinc-500 py-10">
          <Newspaper className="w-8 h-8 mx-auto opacity-20 mb-2.5" />
          <p className="text-xs font-mono font-bold uppercase text-zinc-400">No matching news anchors</p>
          <p className="text-[10px] text-zinc-600 font-mono mt-1">Try updating your filters or click Refresh to fetch again.</p>
        </div>
      ) : (
        <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1">
          {filteredArticles.map((art, idx) => {
            const isBullish = art.sentiment === "BULLISH";
            const isBearish = art.sentiment === "BEARISH";

            return (
              <div 
                key={idx}
                className="p-4 border rounded-xl bg-[#11191d]/40 transition border-[#1c282d] hover:border-zinc-700/80 duration-200 group relative"
              >
                {/* Header indicators */}
                <div className="flex items-center justify-between gap-2.5 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono font-black uppercase text-[var(--color-accent)] tracking-wider">
                      {art.source}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-neutral-600"></span>
                    <span className="text-[9px] font-mono text-[#718a93]">
                      {art.timestamp}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Sentiment Badge */}
                    <span className={`px-1.5 py-0.5 rounded-[4px] font-mono text-[8.5px] font-black uppercase leading-none border ${
                      isBullish 
                        ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400" 
                        : isBearish 
                          ? "bg-rose-500/10 border-rose-500/25 text-rose-400" 
                          : "bg-white/5 border-white/10 text-zinc-400"
                    }`}>
                      {art.sentiment}
                    </span>
                    
                    {/* Impact rating badge */}
                    <span className="px-1.5 py-0.5 rounded-[4px] bg-amber-500/15 border border-amber-500/20 text-amber-500 font-mono text-[8.5px] font-black uppercase leading-none flex items-center gap-0.5">
                      <Zap className="w-2.5 h-2.5 fill-current text-amber-500" />
                      impact: {art.impactScore}
                    </span>
                  </div>
                </div>

                {/* Article Headline */}
                <h4 
                  className="font-sans font-bold text-xs text-white group-hover:text-[var(--color-accent)] transition mb-1.5 leading-snug"
                  style={{ color: isDark ? "#ffffff" : "#111827" }}
                >
                  {art.title}
                </h4>

                {/* Article Summary */}
                <p className="text-[11px] font-sans text-neutral-400 group-hover:text-neutral-300 transition leading-relaxed">
                  {art.summary}
                </p>

                {/* Micro bottom layout matching broker terminals */}
                <div className="flex justify-between items-center mt-3 border-t border-[#1d272b]/60 pt-2 opacity-0 group-hover:opacity-100 transition duration-300">
                  <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest">
                    AITRADEX SECURE DESK • PARSED SIGNALS
                  </span>
                  <span className="text-[8.5px] font-mono text-amber-400 flex items-center gap-0.5">
                    Real-time verification active
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Grounding Source footers section with clickable real URLs */}
      {!error && !loading && groundingSources.length > 0 && (
        <div className="border-t border-[#253238]/60 mt-5 pt-4">
          <h4 className="text-[9px] font-mono font-black uppercase tracking-[0.25em] text-[#718a93] mb-3 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-[#718a93]" />
            Search footprint sources & Grounding verification
          </h4>
          
          <div className="flex flex-wrap gap-2.5">
            {groundingSources.map((source, idx) => (
              <a
                key={idx}
                href={source.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-black/40 border border-[#1b2529] hover:border-[var(--color-accent)]/80 text-[10px] font-mono text-neutral-400 hover:text-white transition flex items-center gap-1.5 cursor-pointer max-w-[280px]"
              >
                <span className="truncate max-w-[180px] font-bold" title={source.title}>{source.title}</span>
                <ExternalLink className="w-3 h-3 text-zinc-400 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
