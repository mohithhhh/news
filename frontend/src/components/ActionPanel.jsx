const URGENCY_CONFIG = {
  "act-now": {
    label: "ACT NOW",
    bg: "bg-red-600",
    ring: "ring-red-500/30",
    text: "text-red-100",
    border: "border-red-700",
    icon: "🚨",
    description: "Immediate action required",
  },
  watch: {
    label: "WATCH",
    bg: "bg-amber-600",
    ring: "ring-amber-500/30",
    text: "text-amber-100",
    border: "border-amber-700",
    icon: "👁",
    description: "Monitor closely this week",
  },
  monitor: {
    label: "MONITOR",
    bg: "bg-emerald-700",
    ring: "ring-emerald-500/30",
    text: "text-emerald-100",
    border: "border-emerald-800",
    icon: "📊",
    description: "Track over next month",
  },
};

export default function ActionPanel({ actionWindow }) {
  if (!actionWindow) return null;

  const {
    urgency,
    decision_window,
    recommended_actions,
    historical_analogy,
  } = actionWindow;

  const config = URGENCY_CONFIG[urgency] || URGENCY_CONFIG.monitor;

  return (
    <div className="bg-[#0D1321] border border-slate-800 rounded-xl p-6">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-widest mb-4">
        Action Window
      </h2>

      {/* Urgency badge */}
      <div
        className={`flex items-center gap-3 ${config.bg} bg-opacity-90 border ${config.border} rounded-lg p-4 mb-5 ring-2 ${config.ring}`}
      >
        <span className="text-2xl">{config.icon}</span>
        <div>
          <p className={`text-base font-bold ${config.text}`}>
            {config.label}
          </p>
          <p className={`text-xs ${config.text} opacity-80`}>
            {config.description} · Decision window: {decision_window}
          </p>
        </div>
      </div>

      {/* Recommended actions */}
      {recommended_actions?.length > 0 && (
        <div className="mb-5">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
            Recommended Actions
          </p>
          <ol className="space-y-2.5">
            {recommended_actions.map((action, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-950 border border-blue-800 text-blue-400 text-xs font-bold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {action}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Historical analogy */}
      {historical_analogy && (
        <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">
            Historical Analogy
          </p>
          <p className="text-xs text-slate-400 leading-relaxed italic">
            {historical_analogy}
          </p>
        </div>
      )}
    </div>
  );
}
