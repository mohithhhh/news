import { useState } from "react";
import EventInput from "./components/EventInput";
import ImpactChain from "./components/ImpactChain";
import EntityExposure from "./components/EntityExposure";
import ActionPanel from "./components/ActionPanel";
import SourceBadges from "./components/SourceBadges";
import { analyzeImpact } from "./api";

const AGENT_STEPS = [
  { id: "ingesting", label: "Ingesting sources", sub: "web · reddit · twitter" },
  { id: "classifying", label: "Classifying event", sub: "category · severity · entities" },
  { id: "chaining", label: "Building causal chain", sub: "1st → 2nd → 3rd order" },
  { id: "mapping", label: "Mapping entity exposure", sub: "watchlist · sector" },
  { id: "computing", label: "Computing action window", sub: "urgency · recommendations" },
];

const SEVERITY_STYLES = {
  critical: "bg-red-950/50 border-red-800 text-red-400",
  high: "bg-orange-950/50 border-orange-800 text-orange-400",
  medium: "bg-amber-950/50 border-amber-800 text-amber-400",
  low: "bg-emerald-950/50 border-emerald-800 text-emerald-400",
};

export default function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);

  const handleAnalyze = async (inputs) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setCurrentStep(0);

    // Animate through agent steps while the real API call runs
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) =>
        prev < AGENT_STEPS.length - 1 ? prev + 1 : prev
      );
    }, 2800);

    try {
      const data = await analyzeImpact(inputs);
      setResult(data);
    } catch (err) {
      setError(err.message || "Analysis failed. Check your API keys and backend.");
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
      setCurrentStep(0);
    }
  };

  const cls = result?.classification || {};

  return (
    <div className="min-h-screen bg-[#080C14] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <header className="mb-8 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 tracking-tight">
            Second-Order Impact Mapper
          </h1>
          <p className="text-slate-500 text-sm">
            Multi-agent AI analysis of news events for Indian SMBs
          </p>
        </header>

        {/* Input */}
        <EventInput onAnalyze={handleAnalyze} loading={loading} />

        {/* Loading */}
        {loading && (
          <div className="mt-6 bg-[#0D1321] border border-slate-800 rounded-xl p-6">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-5">
              Running multi-agent analysis
            </p>
            <div className="space-y-4">
              {AGENT_STEPS.map((step, index) => {
                const done = index < currentStep;
                const active = index === currentStep;
                return (
                  <div key={step.id} className="flex items-start gap-4">
                    {/* Status indicator */}
                    <div className="flex flex-col items-center pt-0.5">
                      <div
                        className={`w-3 h-3 rounded-full flex-shrink-0 transition-all ${
                          done
                            ? "bg-emerald-500"
                            : active
                              ? "bg-blue-500 animate-pulse"
                              : "bg-slate-700"
                        }`}
                      />
                      {index < AGENT_STEPS.length - 1 && (
                        <div
                          className={`w-px flex-1 mt-1 ${done ? "bg-emerald-800" : "bg-slate-800"}`}
                          style={{ height: "1.5rem" }}
                        />
                      )}
                    </div>
                    {/* Labels */}
                    <div>
                      <p
                        className={`text-sm font-medium transition-colors ${
                          done
                            ? "text-emerald-400"
                            : active
                              ? "text-white"
                              : "text-slate-600"
                        }`}
                      >
                        {step.label}
                        {active && (
                          <span className="text-blue-400 ml-1 animate-pulse">
                            …
                          </span>
                        )}
                        {done && (
                          <span className="text-emerald-500 ml-1">✓</span>
                        )}
                      </p>
                      <p
                        className={`text-xs ${done || active ? "text-slate-500" : "text-slate-700"}`}
                      >
                        {step.sub}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-6 bg-red-950/30 border border-red-900 rounded-xl p-4 flex items-start gap-3">
            <span className="text-red-500 mt-0.5">⚠</span>
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <div className="mt-8 space-y-6">
            {/* Meta row */}
            <div className="flex items-center gap-3 flex-wrap">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${SEVERITY_STYLES[cls.severity] || SEVERITY_STYLES.medium}`}
              >
                {cls.severity?.toUpperCase()} SEVERITY
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold border bg-blue-950/50 border-blue-800 text-blue-400">
                {cls.event_category?.replace(/_/g, " ").toUpperCase()}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold border bg-slate-800 border-slate-700 text-slate-300">
                {cls.region}
              </span>
              {cls.primary_entities?.map((e) => (
                <span
                  key={e}
                  className="px-3 py-1 rounded-full text-xs border bg-slate-900 border-slate-700 text-slate-400"
                >
                  {e}
                </span>
              ))}
              {result.cached && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold border bg-purple-950/50 border-purple-800 text-purple-400">
                  CACHED
                </span>
              )}
              <div className="ml-auto">
                <SourceBadges sources={result.sources} />
              </div>
            </div>

            {/* Confidence bar */}
            {cls.confidence != null && (
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-600 w-24">
                  Confidence
                </span>
                <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${cls.confidence}%` }}
                  />
                </div>
                <span className="text-xs font-mono text-slate-500 w-10 text-right">
                  {cls.confidence}%
                </span>
              </div>
            )}

            {/* Main grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Impact chain — 2/3 width */}
              <div className="lg:col-span-2">
                <ImpactChain
                  causalChain={result.causal_chain}
                  query={result.query}
                />
              </div>

              {/* Side panel — 1/3 width */}
              <div className="space-y-6">
                <ActionPanel actionWindow={result.action_window} />
                <EntityExposure entityExposure={result.entity_exposure} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
