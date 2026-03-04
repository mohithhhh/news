function ExposureBadge({ level }) {
  const styles = {
    high: "bg-red-950/60 border-red-800 text-red-400",
    medium: "bg-amber-950/60 border-amber-800 text-amber-400",
    low: "bg-emerald-950/60 border-emerald-800 text-emerald-400",
  };
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${styles[level] || styles.medium}`}
    >
      {level}
    </span>
  );
}

function ScoreBar({ score }) {
  const color =
    score >= 70
      ? "bg-red-500"
      : score >= 40
        ? "bg-amber-500"
        : "bg-emerald-500";
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all`}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>
      <span className="text-xs font-mono text-slate-400 w-8 text-right">
        {score}
      </span>
    </div>
  );
}

export default function EntityExposure({ entityExposure }) {
  if (!entityExposure) return null;

  const { sector_exposure, exposure_score, exposed_entities, safe_entities } =
    entityExposure;

  return (
    <div className="bg-[#0D1321] border border-slate-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-widest">
          Entity Exposure
        </h2>
        <ExposureBadge level={sector_exposure} />
      </div>

      {/* Sector score */}
      <div className="mb-5">
        <div className="flex justify-between text-xs text-slate-500 mb-1.5">
          <span>Sector exposure score</span>
          <span>{exposure_score}/100</span>
        </div>
        <ScoreBar score={exposure_score} />
      </div>

      {/* Exposed */}
      {exposed_entities?.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-red-400 uppercase tracking-widest mb-2">
            At Risk
          </p>
          <div className="space-y-2">
            {exposed_entities.map((e, i) => (
              <div
                key={i}
                className="bg-red-950/10 border border-red-900/40 rounded-lg p-3"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-200">
                    {e.name}
                  </span>
                  <ExposureBadge level={e.exposure} />
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {e.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Safe */}
      {safe_entities?.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest mb-2">
            Relatively Safe
          </p>
          <div className="space-y-2">
            {safe_entities.map((e, i) => (
              <div
                key={i}
                className="bg-emerald-950/10 border border-emerald-900/40 rounded-lg p-3"
              >
                <p className="text-sm font-medium text-slate-200 mb-1">
                  {e.name}
                </p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {e.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
