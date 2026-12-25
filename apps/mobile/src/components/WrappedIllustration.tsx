import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import { COLORS } from "./ui";

/**
 * Custom vector illustrations for each Wrapped slide, using the app's
 * dark-olive and lime-green palette so they render crisply offline and at any DPI.
 */
export function SlideIllustration({
  slideIndex,
  consistencyPct,
  weekdayCounts,
}: {
  slideIndex: number;
  consistencyPct: number;
  weekdayCounts: number[];
}) {
  if (slideIndex === 0) {
    // Consistency ring + orbital halo
    const r = 42;
    const circumference = 2 * Math.PI * r;
    const clamped = Math.max(8, Math.min(100, consistencyPct || 12));
    const dashOffset = circumference * (1 - clamped / 100);
    return (
      <Svg width={132} height={132} viewBox="0 0 132 132">
        <Defs>
          <RadialGradient id="consGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={COLORS.accent} stopOpacity="0.24" />
            <Stop offset="100%" stopColor={COLORS.accent} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx="66" cy="66" r="62" fill="url(#consGlow)" />
        <Circle
          cx="66"
          cy="66"
          r="54"
          stroke="rgba(183,255,0,0.22)"
          strokeWidth="1.5"
          strokeDasharray="4 6"
          fill="none"
        />
        <Circle
          cx="66"
          cy="66"
          r={r}
          stroke="rgba(255,255,255,0.09)"
          strokeWidth="9"
          fill="none"
        />
        <Circle
          cx="66"
          cy="66"
          r={r}
          stroke={COLORS.accent}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 66 66)"
          fill="none"
        />
        <Circle cx="66" cy="24" r="4" fill="#F4F7F2" />
        <Path
          d="M57 67l6 6 13-14"
          stroke={COLORS.accent}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    );
  }

  if (slideIndex === 1) {
    // Active minutes: ascending energy bars + pulse wave
    const heights = [26, 42, 34, 58, 74, 92];
    return (
      <Svg width={140} height={124} viewBox="0 0 140 124">
        <Defs>
          <LinearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={COLORS.accent} stopOpacity="1" />
            <Stop offset="100%" stopColor={COLORS.accent} stopOpacity="0.22" />
          </LinearGradient>
        </Defs>
        <Circle cx="92" cy="44" r="48" fill="rgba(183,255,0,0.09)" />
        {heights.map((h, idx) => (
          <Rect
            key={idx}
            x={14 + idx * 19}
            y={104 - h}
            width={11}
            height={h}
            rx={5.5}
            fill={idx >= 4 ? "url(#barGrad)" : "rgba(183,255,0,0.28)"}
          />
        ))}
        <Path
          d="M16 68 Q44 42, 68 52 T124 18"
          stroke="#F4F7F2"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
        <Circle cx="124" cy="18" r="4.5" fill={COLORS.accent} />
      </Svg>
    );
  }

  if (slideIndex === 2) {
    // Longest streak: stylized flame + concentric rings
    return (
      <Svg width={132} height={132} viewBox="0 0 132 132">
        <Defs>
          <RadialGradient id="flameGlow" cx="50%" cy="55%" r="50%">
            <Stop offset="0%" stopColor={COLORS.accent} stopOpacity="0.28" />
            <Stop offset="100%" stopColor={COLORS.accent} stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id="flameFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#D8FF66" />
            <Stop offset="100%" stopColor={COLORS.accent} />
          </LinearGradient>
        </Defs>
        <Circle cx="66" cy="68" r="60" fill="url(#flameGlow)" />
        <Circle
          cx="66"
          cy="68"
          r="49"
          stroke="rgba(183,255,0,0.18)"
          strokeWidth="1.5"
          fill="none"
        />
        <Path
          d="M68 20 C68 38, 92 48, 92 72 C92 89, 80 102, 66 102 C51 102, 40 90, 40 73 C40 58, 49 48, 55 42 C55 52, 61 56, 65 53 C61 42, 62 29, 68 20 Z"
          fill="url(#flameFill)"
        />
        <Path
          d="M66 64 C72 70, 76 76, 76 84 C76 91, 71 96, 66 96 C60 96, 56 91, 56 84 C56 76, 61 70, 66 64 Z"
          fill="#101800"
        />
        <Circle cx="28" cy="40" r="3" fill={COLORS.accent} />
        <Circle cx="106" cy="48" r="2.5" fill="#F4F7F2" />
      </Svg>
    );
  }

  // Slide 3: Best weekday skyline (Monday-first order)
  const monFirst = [
    weekdayCounts[1] ?? 0,
    weekdayCounts[2] ?? 0,
    weekdayCounts[3] ?? 0,
    weekdayCounts[4] ?? 0,
    weekdayCounts[5] ?? 0,
    weekdayCounts[6] ?? 0,
    weekdayCounts[0] ?? 0,
  ];
  const maxVal = Math.max(...monFirst, 1);
  const peakIdx = monFirst.indexOf(Math.max(...monFirst));

  return (
    <Svg width={144} height={124} viewBox="0 0 144 124">
      <Circle cx="72" cy="60" r="52" fill="rgba(183,255,0,0.08)" />
      {monFirst.map((val, idx) => {
        const ratio = val > 0 ? val / maxVal : 0.25 + (idx % 3) * 0.14;
        const h = Math.round(24 + ratio * 58);
        const isPeak = idx === peakIdx;
        const x = 11 + idx * 18;
        const y = 104 - h;
        return (
          <Rect
            key={idx}
            x={x}
            y={y}
            width={12}
            height={h}
            rx={6}
            fill={isPeak ? COLORS.accent : "rgba(255,255,255,0.12)"}
          />
        );
      })}
      <Circle cx={17 + peakIdx * 18} cy={12} r="4.5" fill={COLORS.accent} />
    </Svg>
  );
}

/** Radiant laurel-ring backdrop for the Milestone Recap Dialog emblem. */
export function MilestoneEmblemRing() {
  return (
    <Svg width={120} height={92} viewBox="0 0 120 92" style={{ position: "absolute", top: 12 }}>
      <Defs>
        <RadialGradient id="modalHalo" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor={COLORS.accent} stopOpacity="0.28" />
          <Stop offset="100%" stopColor={COLORS.accent} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx="60" cy="46" r="45" fill="url(#modalHalo)" />
      <Path
        d="M28 62 C20 48, 22 30, 34 20"
        stroke="rgba(183,255,0,0.5)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M92 62 C100 48, 98 30, 86 20"
        stroke="rgba(183,255,0,0.5)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx="24" cy="42" r="2.5" fill={COLORS.accent} />
      <Circle cx="96" cy="42" r="2.5" fill={COLORS.accent} />
    </Svg>
  );
}
