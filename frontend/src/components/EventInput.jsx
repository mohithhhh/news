import { useState } from "react";

const SECTORS = [
  "logistics",
  "retail",
  "manufacturing",
  "technology",
  "agriculture",
  "textiles",
  "food & beverage",
  "real estate",
  "healthcare",
  "finance",
  "construction",
  "hospitality",
  "export",
  "import",
  "general",
];

const EXAMPLE_QUERIES = [
  "RBI hikes repo rate by 25bps to control inflation",
  "India imposes 20% import duty on electronic components",
  "Rupee falls to 87 against USD amid global risk-off sentiment",
  "India-US trade deal collapses over pharma IP disagreement",
];

export default function EventInput({ onAnalyze, loading }) {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("logistics");
  const [watchlistInput, setWatchlistInput] = useState("");

  const watchlist = watchlistInput
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim() || loading) return;
    onAnalyze({ query: query.trim(), sector, watchlist });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#0D1321] border border-slate-800 rounded-xl p-6 shadow-lg"
    >
      <div className="space-y-5">
        {/* Query */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-widest">
            News Event or Topic
          </label>
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. RBI hikes repo rate by 25bps to control inflation…"
            className="w-full bg-[#080C14] border border-slate-700 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 resize-none transition-colors"
            rows={3}
            disabled={loading}
          />
          {/* Quick examples */}
          <div className="flex flex-wrap gap-2 mt-2">
            {EXAMPLE_QUERIES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setQuery(ex)}
                disabled={loading}
                className="text-xs text-slate-500 hover:text-slate-300 underline underline-offset-2 transition-colors"
              >
                {ex.slice(0, 38)}…
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Sector */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-widest">
              Your Sector
            </label>
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="w-full bg-[#080C14] border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-colors"
              disabled={loading}
            >
              {SECTORS.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Watchlist */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-widest">
              Watchlist{" "}
              <span className="normal-case font-normal text-slate-600">
                (comma-separated)
              </span>
            </label>
            <input
              type="text"
              value={watchlistInput}
              onChange={(e) => setWatchlistInput(e.target.value)}
              placeholder="Delhivery, Maersk, BlueDart…"
              className="w-full bg-[#080C14] border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-colors"
              disabled={loading}
            />
            {watchlist.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {watchlist.map((w) => (
                  <span
                    key={w}
                    className="px-2 py-0.5 bg-blue-950/50 border border-blue-900 text-blue-300 text-xs rounded-full"
                  >
                    {w}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="w-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors text-sm tracking-wide"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg
                className="animate-spin h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8H4z"
                />
              </svg>
              Analyzing…
            </span>
          ) : (
            "Analyze Impact"
          )}
        </button>
      </div>
    </form>
  );
}
