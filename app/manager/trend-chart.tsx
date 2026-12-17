import { formatMonth, formatShortMonth } from "@/lib/months";

export type TrendPoint = { month: string; value: number };

type TrendChartProps = {
  points: TrendPoint[];
  selectedMonth: string;
  variant: "area" | "line" | "callout";
};

// Drawing area inside a 220 x 110 view box. Scores run from 1 to 5.
const LEFT = 22;
const RIGHT = 214;
const TOP = 8;
const BOTTOM = 90;
const MAX_MONTHS = 6;
const TICKS = [1, 2, 3, 4, 5];

const toY = (value: number) => BOTTOM - ((value - 1) / 4) * (BOTTOM - TOP);

/** Monthly averages. Hover a point for its exact value. */
export function TrendChart({ points, selectedMonth, variant }: TrendChartProps) {
  const recent = points.slice(-MAX_MONTHS);
  const step = (RIGHT - LEFT - 20) / Math.max(recent.length - 1, 1);
  const dots = recent.map((point, index) => ({
    ...point,
    x: recent.length === 1 ? (LEFT + RIGHT) / 2 : LEFT + 10 + index * step,
    y: toY(point.value),
    isSelected: point.month === selectedMonth,
  }));
  const selected = dots.find((dot) => dot.isSelected);

  // Smooth steps between points that never rise above or dip below the real values.
  const line = dots.reduce((path, dot, index) => {
    if (index === 0) return `M${dot.x} ${dot.y}`;
    const previous = dots[index - 1];
    const middle = (previous.x + dot.x) / 2;
    return `${path} C${middle} ${previous.y} ${middle} ${dot.y} ${dot.x} ${dot.y}`;
  }, "");
  const area = `${line} L${dots[dots.length - 1].x} ${BOTTOM} L${dots[0].x} ${BOTTOM} Z`;
  const summary = dots
    .map((dot) => `${formatMonth(dot.month)} ${dot.value.toFixed(1)}`)
    .join(", ");

  return (
    <svg
      viewBox="0 0 220 110"
      role="img"
      aria-label={`Monthly average: ${summary}`}
      className="w-full fill-neutral-600"
      fontSize="11"
    >
      {TICKS.map((tick) => (
        <g key={tick}>
          <text x="0" y={toY(tick) + 3}>
            {tick}.0
          </text>
          {variant === "area" && (
            <line
              x1={LEFT}
              x2={RIGHT}
              y1={toY(tick)}
              y2={toY(tick)}
              className="stroke-neutral-100"
            />
          )}
        </g>
      ))}
      {variant === "line" &&
        dots.map((dot) => (
          <line
            key={dot.month}
            x1={dot.x}
            x2={dot.x}
            y1={TOP}
            y2={BOTTOM}
            strokeDasharray="4 3"
            className="stroke-neutral-200"
          />
        ))}

      {variant === "area" && dots.length > 1 && <path d={area} className="fill-neutral-200" />}
      {selected && (
        <line
          x1={selected.x}
          x2={selected.x}
          y1={variant === "callout" ? TOP : selected.y}
          y2={BOTTOM}
          className={variant === "callout" ? "stroke-neutral-400" : "stroke-black"}
        />
      )}
      <path d={line} fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-black" />

      {dots.map((dot) => (
        <g key={dot.month}>
          <circle
            cx={dot.x}
            cy={dot.y}
            r={dot.isSelected ? 5 : 3}
            strokeWidth="2"
            className="fill-black stroke-white"
          />
          <circle cx={dot.x} cy={dot.y} r="12" className="fill-transparent">
            <title>{`${formatMonth(dot.month)}: ${dot.value.toFixed(1)}`}</title>
          </circle>
          <text
            x={dot.x}
            y="107"
            textAnchor="middle"
            className={dot.isSelected ? "fill-black font-semibold" : undefined}
          >
            {formatShortMonth(dot.month)}
          </text>
        </g>
      ))}

      {variant === "callout" && selected && <Callout {...selected} />}
    </svg>
  );
}

/** The selected month's value in a badge beside its point, on whichever side has room. */
function Callout({ x, y, value }: { x: number; y: number; value: number }) {
  const width = 32;
  const left = x - width - 9 > LEFT ? x - width - 9 : x + 9;
  return (
    <g>
      <rect x={left} y={y - 10} width={width} height="20" rx="5" className="fill-black" />
      <text
        x={left + width / 2}
        y={y + 4}
        textAnchor="middle"
        className="fill-white font-semibold"
      >
        {value.toFixed(1)}
      </text>
    </g>
  );
}
