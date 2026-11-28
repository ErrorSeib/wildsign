/**
 * The painted title card.
 *
 * Everything here is drawn, not loaded: layered low-poly ridges in the same
 * three-quarter language as the overworld, a cold Vespera sky, and the broken
 * ring of Warden sigils around the old moon. It is completely static — no
 * animation, so it costs nothing on the frame budget and needs no reduced-motion
 * variant.
 */

/** One peak of a ridge: x, y of the summit. */
type Peak = [number, number];

const ridge = (base: number, peaks: Peak[], close = 720): string => {
  const points: Peak[] = [[0, base + 26], ...peaks, [1280, base + 26], [1280, close], [0, close]];
  return points.map(([x, y]) => `${x},${Math.round(y)}`).join(' ');
};

const FAR_RIDGE = ridge(392, [
  [70, 404],
  [150, 350],
  [232, 386],
  [318, 322],
  [398, 372],
  [470, 340],
  [548, 384],
  [640, 318],
  [716, 366],
  [800, 336],
  [884, 388],
  [968, 344],
  [1052, 380],
  [1132, 336],
  [1218, 386],
]);

const MID_RIDGE = ridge(452, [
  [0, 476],
  [96, 424],
  [178, 460],
  [252, 402],
  [330, 452],
  [412, 414],
  [488, 462],
  [572, 430],
  [648, 468],
  [742, 428],
  [828, 466],
  [910, 420],
  [1000, 460],
  [1088, 424],
  [1176, 462],
  [1280, 430],
]);

const NEAR_RIDGE = ridge(556, [
  [0, 600],
  [110, 556],
  [206, 592],
  [300, 566],
  [392, 596],
  [500, 560],
  [610, 598],
  [700, 566],
  [790, 596],
  [900, 558],
  [1000, 592],
  [1104, 564],
  [1200, 598],
  [1280, 572],
]);

/**
 * The road north, drawn as a filled ribbon: wide at the player's end, narrow at
 * the pass. A stroked line reads as a rope, not a road.
 */
const ROAD =
  'M 1216 740 C 1180 684 1132 596 1090 458 L 1104 458 C 1146 596 1236 700 1300 740 Z';

/** Pines standing on the near ridge, drawn as three stacked facets each. */
const PINES: [number, number, number][] = [
  [96, 566, 30],
  [132, 574, 22],
  [250, 602, 26],
  [936, 572, 30],
  [978, 580, 22],
  [392, 590, 18],
  [1150, 604, 24],
];

const STARS: [number, number, number][] = [
  [48, 62, 2], [110, 132, 1], [186, 44, 1], [252, 108, 2], [318, 58, 1],
  [382, 146, 1], [430, 36, 2], [498, 116, 1], [566, 74, 1], [614, 26, 2],
  [700, 128, 1], [744, 52, 1], [806, 94, 2], [872, 40, 1], [938, 122, 1],
  [1004, 66, 2], [1062, 146, 1], [1128, 48, 1], [1192, 102, 2], [1246, 34, 1],
  [80, 196, 1], [200, 176, 2], [330, 214, 1], [452, 190, 1], [578, 206, 2],
  [712, 178, 1], [838, 212, 1], [966, 186, 2], [1094, 208, 1], [1218, 174, 1],
  [26, 300, 1], [146, 268, 1], [262, 320, 2], [1120, 300, 1], [1248, 264, 1],
];

/**
 * Seven of the eight sigils: the gap is at the north, where the last one is
 * missing. That is the whole plot, drawn in eight marks.
 */
const SIGILS = Array.from({ length: 8 }, (_, i) => i)
  .filter((i) => i !== 0)
  .map((i) => {
    const angle = (i * 45 - 90) * (Math.PI / 180);
    return [200 + Math.cos(angle) * 108, 306 + Math.sin(angle) * 108] as const;
  });

function Sigil({ x, y, i }: { x: number; y: number; i: number }) {
  const r = 6;
  return (
    <polygon
      key={i}
      points={`${x},${y - r} ${x + r},${y} ${x},${y + r} ${x - r},${y}`}
      fill="#e8b64c"
      stroke="#241a08"
      strokeWidth={1.5}
    />
  );
}

export function TitleArt() {
  return (
    <svg className="title-art" viewBox="0 0 1280 720" aria-hidden="true">
      <defs>
        <linearGradient id="title-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050c14" />
          <stop offset="0.42" stopColor="#0d2033" />
          <stop offset="0.66" stopColor="#1d3b4e" />
          <stop offset="1" stopColor="#0a1622" />
        </linearGradient>
        <radialGradient id="title-moon-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#d8e8ee" stopOpacity="0.5" />
          <stop offset="0.45" stopColor="#8fb4c6" stopOpacity="0.18" />
          <stop offset="1" stopColor="#8fb4c6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="title-fog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fa8bb" stopOpacity="0" />
          <stop offset="0.5" stopColor="#7fa8bb" stopOpacity="0.16" />
          <stop offset="1" stopColor="#7fa8bb" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="title-vignette" cx="0.5" cy="0.46" r="0.72">
          <stop offset="0.55" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.55" />
        </radialGradient>
      </defs>

      <rect width={1280} height={720} fill="url(#title-sky)" />

      {STARS.map(([x, y, r], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width={r * 2}
          height={r * 2}
          fill={r === 2 ? '#cfe4ef' : '#7e9db4'}
          opacity={r === 2 ? 0.9 : 0.55}
        />
      ))}

      {/* The old moon, and the eight sigils the Wardens cut from it. */}
      <circle cx={200} cy={306} r={150} fill="url(#title-moon-glow)" />
      <circle cx={200} cy={306} r={74} fill="#cfdfe7" />
      <circle cx={200} cy={306} r={74} fill="#9fb8c6" opacity={0.28} />
      <path
        d="M 200 232 A 74 74 0 0 1 200 380 A 54 74 0 0 0 200 232 Z"
        fill="#7f9cad"
        opacity={0.5}
      />
      <ellipse cx={176} cy={286} rx={13} ry={10} fill="#8ea7b6" opacity={0.45} />
      <ellipse cx={222} cy={330} rx={9} ry={7} fill="#8ea7b6" opacity={0.4} />
      <ellipse cx={206} cy={272} rx={6} ry={5} fill="#8ea7b6" opacity={0.35} />
      {SIGILS.map(([x, y], i) => (
        <Sigil key={i} x={x} y={y} i={i} />
      ))}

      <polygon points={FAR_RIDGE} fill="#16283a" />
      <polygon
        points={FAR_RIDGE}
        fill="none"
        stroke="#2b4660"
        strokeWidth={2}
        opacity={0.55}
      />
      <polygon points={MID_RIDGE} fill="#11202e" />
      <polygon points={MID_RIDGE} fill="none" stroke="#2a4257" strokeWidth={2} opacity={0.5} />
      <rect x={0} y={430} width={1280} height={130} fill="url(#title-fog)" />

      <polygon points={NEAR_RIDGE} fill="#0a131a" />
      <polyline
        points="0,600 110,556 206,592 300,566 392,596 500,560 610,598 700,566 790,596 900,558 1000,592 1104,564 1200,598 1280,572"
        fill="none"
        stroke="#1b3140"
        strokeWidth={3}
        opacity={0.9}
      />
      {/* The road is on the near hillside, so it is drawn over the ridge and
          runs from the pass in the distance down to the player's feet. */}
      <path d={ROAD} fill="#5f5340" stroke="#8b7a55" strokeWidth={2} />
      <path d={ROAD} fill="none" stroke="#3d352a" strokeWidth={2} opacity={0.6} />
      {/* Two rocks make the notch a pass rather than a lamp post. */}
      <polygon points="1074,452 1088,430 1092,458 1078,466" fill="#0d1a24" />
      <polygon points="1112,452 1104,428 1098,458 1106,468" fill="#101f29" />
      <circle cx={1097} cy={456} r={16} fill="#ffd76a" opacity={0.12} />
      <circle cx={1097} cy={456} r={5} fill="#ffd76a" />

      {PINES.map(([x, y, h], i) => (
        <g key={`pine-${i}`}>
          <polygon
            points={`${x - h * 0.34},${y} ${x},${y - h} ${x},${y}`}
            fill="#0b1720"
          />
          <polygon
            points={`${x},${y - h} ${x + h * 0.34},${y} ${x},${y}`}
            fill="#101f29"
          />
        </g>
      ))}

      <rect width={1280} height={720} fill="url(#title-vignette)" />
    </svg>
  );
}
