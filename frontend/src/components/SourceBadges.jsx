export default function SourceBadges({ sources }) {
  if (!sources) return null;

  const badges = [
    {
      label: "Web",
      count: sources.web_count,
      bg: "bg-sky-950/60",
      border: "border-sky-800",
      text: "text-sky-400",
      icon: "🌐",
    },
    {
      label: "Reddit",
      count: sources.reddit_count,
      bg: "bg-orange-950/60",
      border: "border-orange-800",
      text: "text-orange-400",
      icon: "👾",
    },
    {
      label: "Twitter/X",
      count: sources.twitter_count,
      bg: "bg-slate-800/60",
      border: "border-slate-700",
      text: "text-slate-300",
      icon: "𝕏",
    },
  ];

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {badges.map(({ label, count, bg, border, text, icon }) => (
        <span
          key={label}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${bg} ${border} ${text}`}
        >
          <span>{icon}</span>
          <span>
            {count} {label}
          </span>
        </span>
      ))}
      <span className="text-xs text-slate-600">
        {sources.total_count} total sources
      </span>
    </div>
  );
}
