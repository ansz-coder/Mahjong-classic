import { useRef } from "react";
import { useSettings } from "@/lib/settings";
import { NUM_ZH, WIND_ZH, DRAGON_ZH, FLOWER_ZH } from "@/lib/tiles";

const DOTS = {
  1: [[50, 50]], 2: [[50, 26], [50, 74]], 3: [[25, 20], [50, 50], [75, 80]],
  4: [[30, 26], [70, 26], [30, 74], [70, 74]], 5: [[28, 22], [72, 22], [50, 50], [28, 78], [72, 78]],
  6: [[30, 18], [70, 18], [30, 50], [70, 50], [30, 82], [70, 82]],
  7: [[22, 13], [50, 25], [78, 37], [30, 62], [70, 62], [30, 87], [70, 87]],
  8: [[30, 12], [70, 12], [30, 37], [70, 37], [30, 63], [70, 63], [30, 88], [70, 88]],
  9: [[22, 18], [50, 18], [78, 18], [22, 50], [50, 50], [78, 50], [22, 82], [50, 82], [78, 82]],
};
const DOT_R = { 1: 30, 2: 16, 3: 14, 4: 15, 5: 13, 6: 12, 7: 10.5, 8: 10, 9: 10.5 };
const DOT_COL = ["#1E4F92", "#167A45", "#C81E1E"];

const STICKS = {
  2: [[50, 40], [50, 100]], 3: [[50, 40], [30, 100], [70, 100]], 4: [[32, 40], [68, 40], [32, 100], [68, 100]],
  5: [[28, 40], [72, 40], [50, 70, 1], [28, 100], [72, 100]],
  6: [[25, 40], [50, 40], [75, 40], [25, 100], [50, 100], [75, 100]],
  7: [[50, 24, 1], [25, 70], [50, 70], [75, 70], [25, 114], [50, 114], [75, 114]],
  8: [[22, 40], [41, 40], [59, 40], [78, 40], [22, 100], [41, 100], [59, 100], [78, 100]],
  9: [[25, 26], [50, 26, 1], [75, 26], [25, 70], [50, 70, 1], [75, 70], [25, 114], [50, 114, 1], [75, 114]],
};

const Dot = ({ x, y, r, c }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="none" stroke={c} strokeWidth={r * 0.28} />
    <circle cx={x} cy={y} r={r * 0.55} fill={c} opacity="0.85" />
    <circle cx={x} cy={y} r={r * 0.2} fill="#FCFBF7" />
  </g>
);

const Stick = ({ x, y, red, h }) => {
  const c = red ? "#C81E1E" : "#167A45";
  return (
    <g>
      <rect x={x - 5.5} y={y - h / 2} width="11" height={h} rx="5" fill={c} />
      <rect x={x - 6.5} y={y - 1.5} width="13" height="3" rx="1.5" fill="#0B4A28" />
      <rect x={x - 1.2} y={y - h / 2 + 3} width="2.4" height={h - 6} fill="#FCFBF7" opacity="0.35" />
    </g>
  );
};

const Bird = () => (
  <g>
    <path d="M20 95 Q35 60 62 62 Q80 64 82 48 Q86 40 78 36 L88 30 L80 30 Q70 26 66 40 Q60 52 40 56 Z" fill="#167A45" />
    <circle cx="74" cy="38" r="7" fill="#C81E1E" />
    <path d="M20 95 L8 120 L30 108 L34 124 L44 100 Z" fill="#1E4F92" />
    <path d="M40 70 Q55 72 60 90 L48 104 Z" fill="#C81E1E" opacity="0.85" />
  </g>
);

const Glyph = ({ ch, color, size = 74, y = 96 }) => (
  <text x="50" y={y} textAnchor="middle" fontSize={size} fontFamily="'Noto Serif TC', serif" fontWeight="900" fill={color}>{ch}</text>
);

const Carved = ({ ch, color, size, y, font, stroke }) => (
  <g fontSize={size} fontFamily={font} fontWeight="900" textAnchor="middle">
    <text x="51.2" y={y + 1.6} fill="#FFFFFF" opacity="0.95" stroke="#FFFFFF" strokeWidth={stroke}>{ch}</text>
    <text x="49.2" y={y - 0.8} fill="rgba(60,40,20,0.35)" stroke="rgba(60,40,20,0.35)" strokeWidth={stroke}>{ch}</text>
    <text x="50" y={y} fill={color} stroke={color} strokeWidth={stroke} strokeLinejoin="round">{ch}</text>
  </g>
);

const Corner = ({ v }) => (
  <text x="8" y="24" fontSize="22" fontFamily="'Cinzel', serif" fontWeight="900" fill="#1E3A6E">{v}</text>
);

export const TileFace = ({ type, arabic }) => {
  let body;
  if (type < 9) {
    body = (
      <>
        <Carved ch={NUM_ZH[type]} color="#0A0A0A" size={type === 0 ? 84 : 68} y={type === 0 ? 66 : 64} font="'Ma Shan Zheng', 'Noto Serif TC', serif" stroke={3.2} />
        <Carved ch="萬" color="#8B1414" size={62} y={129} font="'Noto Serif TC', serif" stroke={2} />
      </>
    );
  } else if (type < 18) {
    const n = type - 8;
    body = DOTS[n].map(([x, y], i) => <Dot key={i} x={x} y={8 + y * 1.24} r={DOT_R[n]} c={n === 1 ? "#C81E1E" : DOT_COL[(i + (n > 6 ? 1 : 0)) % 3]} />);
  } else if (type < 27) {
    const n = type - 17;
    body = n === 1 ? <Bird /> : STICKS[n].map(([x, y, r], i) => <Stick key={i} x={x} y={y} red={r} h={n >= 7 ? 30 : 38} />);
  } else if (type < 31) {
    body = <Glyph ch={WIND_ZH[type - 27]} color="#1E1917" />;
  } else if (type === 31) {
    body = <Glyph ch={DRAGON_ZH[0]} color="#C81E1E" />;
  } else if (type === 32) {
    body = <Glyph ch={DRAGON_ZH[1]} color="#167A45" />;
  } else if (type === 33) {
    body = (
      <g fill="none" stroke="#1E4F92">
        <rect x="20" y="24" width="60" height="92" rx="6" strokeWidth="6" />
        <rect x="30" y="34" width="40" height="72" rx="3" strokeWidth="2.5" />
      </g>
    );
  } else {
    const f = type - 34;
    body = (
      <>
        <Glyph ch={FLOWER_ZH[f]} color={f < 4 ? "#C81E1E" : "#1E4F92"} size={58} y={92} />
        <text x="88" y="128" textAnchor="end" fontSize="18" fontFamily="'Cinzel', serif" fontWeight="700" fill={f < 4 ? "#167A45" : "#C81E1E"}>{(f % 4) + 1}</text>
      </>
    );
  }
  const showCorner = arabic && type < 27;
  return (
    <svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {body}
      {showCorner && <Corner v={(type % 9) + 1} />}
    </svg>
  );
};

export const Tile = ({ type, size = "md", back, onClick, onSwipeUp, selected, suggested, highlight, fresh, testId, sideways }) => {
  const { settings } = useSettings();
  const startY = useRef(null);
  const swiped = useRef(false);
  const down = (e) => { startY.current = e.clientY; swiped.current = false; };
  const move = (e) => {
    if (startY.current != null && onSwipeUp && !swiped.current && startY.current - e.clientY > 28) {
      swiped.current = true; startY.current = null; onSwipeUp();
    }
  };
  const click = () => { if (swiped.current) { swiped.current = false; return; } onClick?.(); };
  const cls = ["mj-tile", `mj-${size}`, back && "mj-back", selected && "mj-selected", suggested && "mj-suggest",
    highlight && "mj-highlight", onClick && "mj-clickable", fresh && "mj-fresh", sideways && "mj-sideways"].filter(Boolean).join(" ");
  return (
    <div className={cls} onClick={onClick ? click : undefined} onPointerDown={onSwipeUp ? down : undefined}
      onPointerMove={onSwipeUp ? move : undefined} onPointerUp={() => { startY.current = null; }} data-testid={testId}>
      {!back && <TileFace type={type} arabic={settings.numMode === "arabic"} />}
    </div>
  );
};
