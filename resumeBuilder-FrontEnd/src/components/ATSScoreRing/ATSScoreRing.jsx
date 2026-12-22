export default function ATSScoreRing({ score = 0, size = 44, strokeWidth = 4, label, sublabel }) {
  const clamped = Math.max(0, Math.min(100, Math.round(score || 0)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const color =
    clamped >= 80 ? '#15803d'
    : clamped >= 65 ? '#2f855a'
    : clamped >= 45 ? '#b45309'
    : '#dc2626';

  return (
    <div className="inline-flex items-center gap-2.5">
      <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E8DFD3"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <span
          className="absolute inset-0 flex items-center justify-center font-semibold text-espresso"
          style={{ fontSize: Math.max(10, Math.round(size * 0.27)) }}
        >
          {clamped}
        </span>
      </div>
      {(label || sublabel) && (
        <div className="leading-tight">
          {label && <div className="text-xs font-semibold text-espresso">{label}</div>}
          {sublabel && <div className="text-[11px] text-warm-gray">{sublabel}</div>}
        </div>
      )}
    </div>
  );
}
