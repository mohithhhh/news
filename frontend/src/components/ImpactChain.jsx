const CERTAINTY = {
  high: {
    dot: "bg-emerald-500",
    badge: "bg-emerald-950/50 border-emerald-800 text-emerald-400",
    card: "border-emerald-900/60 bg-emerald-950/10",
    timeline: "text-emerald-500",
    ring: "ring-emerald-900/40",
  },
  medium: {
    dot: "bg-amber-500",
    badge: "bg-amber-950/50 border-amber-800 text-amber-400",
    card: "border-amber-900/60 bg-amber-950/10",
    timeline: "text-amber-500",
    ring: "ring-amber-900/40",
  },
  low: {
    dot: "bg-red-500",
    badge: "bg-red-950/50 border-red-800 text-red-400",
    card: "border-red-900/60 bg-red-950/10",
    timeline: "text-red-500",
    ring: "ring-red-900/40",
  },
};

function ImpactNode({ item }) {
  const c = CERTAINTY[item.certainty] || CERTAINTY.medium;
  return (
    <div
      className={`border ${c.card} rounded-lg p-4 ring-1 ${c.ring} transition-all hover:brightness-110`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-2 h-2 rounded-full ${c.dot} flex-shrink-0 mt-1.5`}
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-slate-200 leading-relaxed">{item.impact}</p>
          <div className="flex items-center gap-2 mt-2.5">
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded border ${c.badge}`}
            >
              {item.certainty}
            </span>
            <span className={`text-xs ${c.timeline}`}>{item.timeline}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Connector({ label }) {
  return (
    <div className="flex items-center gap-3 py-1 pl-3">
      <div className="flex flex-col items-center">
        <div className="w-px h-5 bg-slate-700" />
        <div className="w-2 h-2 border border-slate-600 rounded-sm rotate-45 bg-slate-800" />
        <div className="w-px h-5 bg-slate-700" />
      </div>
      <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
        {label}
      </span>
    </div>
  );
}

function OrderBlock({ title, subtitle, items, accentClass }) {
  if (!items?.length) return null;
  return (
    <div>
      <div className="flex items-baseline gap-3 mb-3">
        <span className={`text-sm font-bold ${accentClass}`}>{title}</span>
        <span className="text-xs text-slate-600">{subtitle}</span>
        <div className="flex-1 border-t border-slate-800" />
      </div>
      <div className="space-y-2">
        {items.map((item, i) => (
          <ImpactNode key={i} item={item} />
        ))}
      </div>
    </div>
  );
}

export default function ImpactChain({ causalChain, query }) {
  if (!causalChain) return null;

  return (
    <div className="bg-[#0D1321] border border-slate-800 rounded-xl p-6">
      <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-widest mb-5">
        Causal Impact Chain
      </h2>

      {/* Event node */}
      <div className="bg-blue-950/30 border border-blue-900/60 rounded-lg p-4 ring-1 ring-blue-900/30 mb-1">
        <div className="flex items-start gap-3">
          <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
          <div>
            <p className="text-xs font-semibold text-blue-400 uppercase tracking-widest mb-1">
              Event
            </p>
            <p className="text-sm text-slate-200 leading-relaxed">
              {causalChain.event_summary || query}
            </p>
          </div>
        </div>
      </div>

      <Connector label="triggers" />

      <OrderBlock
        title="1st Order"
        subtitle="Direct · 24-48h"
        items={causalChain.first_order}
        accentClass="text-emerald-400"
      />

      <Connector label="cascades to" />

      <OrderBlock
        title="2nd Order"
        subtitle="Indirect · 1-2 weeks"
        items={causalChain.second_order}
        accentClass="text-amber-400"
      />

      <Connector label="evolves into" />

      <OrderBlock
        title="3rd Order"
        subtitle="Systemic · 1-3 months"
        items={causalChain.third_order}
        accentClass="text-red-400"
      />

      {/* Legend */}
      <div className="flex items-center gap-4 mt-6 pt-4 border-t border-slate-800">
        <span className="text-xs text-slate-600">Certainty:</span>
        {[
          { label: "High", dot: "bg-emerald-500" },
          { label: "Medium", dot: "bg-amber-500" },
          { label: "Low", dot: "bg-red-500" },
        ].map(({ label, dot }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${dot}`} />
            <span className="text-xs text-slate-500">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
