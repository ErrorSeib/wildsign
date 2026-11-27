import type { CSSProperties } from 'react';
import type { Zone } from '../game/zones';
import type { Weather } from '../game/weather';

type ArenaMode = 'forest' | 'moor' | 'forge' | 'town' | 'hall';

interface Props {
  zone: Zone;
  /** The foe's primary type colour, used for the sun and rim. */
  accent: string;
  /** A darker type colour behind the sky. */
  shade: string;
  weather?: Weather;
  calm: number;
  trainer: boolean;
}

function modeOf(zone: Zone): ArenaMode {
  if (zone.kind === 'interior') return 'hall';
  if (zone.id === 'foundry_yard' || zone.id === 'ashgate' || zone.id === 'counting_room') return 'forge';
  if (zone.id === 'slagmoor' || zone.id === 'slagmoor_road' || zone.id === 'cairn_hollow') return 'moor';
  if (zone.kind === 'town') return 'town';
  return 'forest';
}

const TREE_X = [40, 110, 185, 260, 365, 470, 600, 700, 805, 905, 1010, 1110, 1200, 1250];
const FAR_TREE_X = [15, 80, 145, 210, 300, 390, 520, 640, 755, 870, 980, 1080, 1170, 1245];

/* Six or so circles share one transform, so the whole drift costs one
   animation group rather than a layer per particle. */
const FIREFLY_GROUPS = [
  [
    [112, 298],
    [176, 246],
    [242, 320],
    [318, 270],
    [386, 338],
    [88, 372],
  ],
  [
    [742, 300],
    [806, 252],
    [876, 318],
    [940, 264],
    [1012, 342],
  ],
  [
    [492, 380],
    [560, 332],
    [626, 286],
    [650, 390],
    [520, 245],
  ],
] as const;

function forest(x: number, y: number, scale: number, key: string) {
  return (
    <path
      key={key}
      d="M0 -170 L28 -76 L12 -76 L38 -12 L48 0 L-48 0 L-38 -12 L-12 -76 L-28 -76 Z"
      transform={`translate(${x} ${y}) scale(${scale})`}
    />
  );
}

export function BattleArena({ zone, accent, shade, weather, calm, trainer }: Props) {
  const mode = modeOf(zone);
  const style = {
    '--arena-sky': zone.palette.sky,
    '--arena-accent': accent,
    '--arena-shade': shade,
    '--arena-ground': zone.palette.ground,
    '--arena-ground-alt': zone.palette.groundAlt,
    '--arena-tree': zone.palette.tree,
    '--arena-ridge': zone.palette.wall,
  } as CSSProperties;

  return (
    <div
      className={`battle-arena mode-${mode}${weather ? ` weather-${weather}` : ''}${
        calm > 0 ? ' calm' : ''
      }${trainer ? ' trainer-arena' : ''}`}
      style={style}
      aria-hidden="true"
    >
      <svg
        className="arena-art"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="arena-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={zone.palette.sky} />
            <stop offset="56%" stopColor={shade} stopOpacity="0.9" />
            <stop offset="100%" stopColor={zone.palette.ground} stopOpacity="0.55" />
          </linearGradient>
          <radialGradient id="arena-sun-grad">
            <stop offset="0%" stopColor={accent} stopOpacity="0.65" />
            <stop offset="42%" stopColor={accent} stopOpacity="0.16" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="arena-horizon-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.16" />
          </linearGradient>
        </defs>

        <rect width="1280" height="720" fill="url(#arena-sky-grad)" />
        <rect y="270" width="1280" height="250" fill="url(#arena-horizon-grad)" />
        <ellipse className="arena-halo" cx="980" cy="168" rx="235" ry="200" fill="url(#arena-sun-grad)" />
        <circle className="arena-sun" cx="980" cy="168" r="44" fill={accent} opacity="0.3" />
        <circle className="arena-sun-core" cx="980" cy="168" r="19" fill={accent} opacity="0.48" />

        <g className="arena-stars" fill="#eef6ff">
          <circle cx="90" cy="91" r="1.6" />
          <circle cx="210" cy="143" r="1.2" />
          <circle cx="332" cy="68" r="1.7" />
          <circle cx="455" cy="119" r="1.1" />
          <circle cx="590" cy="54" r="1.5" />
          <circle cx="690" cy="151" r="1.2" />
          <circle cx="810" cy="86" r="1.4" />
          <circle cx="1110" cy="76" r="1.7" />
          <circle cx="1205" cy="168" r="1.2" />
          <circle cx="660" cy="220" r="1.1" />
        </g>

        <g className="arena-clouds" fill="#dcebf2">
          <path
            className="arena-cloud cloud-a"
            d="M-140 198 h128 l10 -10 h34 l13 -22 h58 l14 -14 h38 l14 14 h52 l12 18 h94 l14 16 h32 v16 h-513 z"
            opacity="0.07"
          />
          <path
            className="arena-cloud cloud-b"
            d="M300 268 h150 l9 -10 h66 l14 -17 h52 l15 17 h70 l12 16 h42 v14 h-430 z"
            opacity="0.052"
          />
          <path
            className="arena-cloud cloud-c"
            d="M820 118 h120 l10 -10 h52 l14 -17 h60 l15 17 h54 l12 18 h54 v14 h-391 z"
            opacity="0.06"
          />
        </g>

        <path
          className="arena-ridge ridge-far"
          d="M0 474 L96 398 L178 444 L286 342 L390 438 L512 370 L618 443 L748 354 L850 431 L980 382 L1090 438 L1188 390 L1280 451 L1280 520 L0 520 Z"
          fill="var(--arena-ridge)"
          opacity="0.2"
        />
        <path
          className="arena-ridge ridge-mid"
          d="M0 506 L115 449 L225 493 L335 425 L440 501 L565 453 L695 507 L820 447 L945 495 L1080 460 L1190 500 L1280 474 L1280 548 L0 548 Z"
          fill="var(--arena-ridge)"
          opacity="0.34"
        />

        {mode === 'forest' && (
          <>
            <g className="arena-treeline far" fill="var(--arena-tree)" opacity="0.35">
              {FAR_TREE_X.map((x, i) => forest(x, 505, 0.54 + (i % 3) * 0.07, `f${i}`))}
            </g>
            <g className="arena-treeline near" fill="var(--arena-tree)" opacity="0.76">
              {TREE_X.map((x, i) => forest(x, 528, 0.75 + (i % 4) * 0.06, `n${i}`))}
            </g>
          </>
        )}

        {mode === 'moor' && (
          <g className="arena-stones" fill="var(--arena-ridge)" opacity="0.75">
            <path d="M116 512 l20 -122 l26 -20 l19 34 l-8 108 z" />
            <path d="M286 520 l9 -144 l31 -9 l14 24 l-6 129 z" />
            <path d="M1060 514 l17 -164 l28 -12 l22 31 l-9 145 z" />
            <path d="M1190 522 l8 -102 l21 -17 l18 24 l-4 95 z" />
            <g opacity="0.5">
              <path d="M65 511 l3 -46 l9 -4 l7 13 l-2 37 z" />
              <path d="M970 519 l4 -54 l11 -2 l6 11 l-2 45 z" />
            </g>
          </g>
        )}

        {mode === 'forge' && (
          <g className="arena-forge" fill="var(--arena-ridge)" opacity="0.78">
            <path d="M52 513 v-148 h58 v-36 h25 v184 z" />
            <path d="M160 513 v-92 h74 v92 z" />
            <path d="M260 513 v-178 h35 l18 35 v143 z" />
            <path d="M338 513 v-70 h52 l13 22 l16 -22 h41 v70 z" />
            <path d="M936 513 v-125 h54 v-48 h23 v173 z" />
            <path d="M1044 513 v-94 h84 v94 z" />
            <path d="M1150 513 v-160 h29 l22 39 v121 z" />
            <g fill="var(--arena-accent)" opacity="0.32">
              <rect x="66" y="400" width="12" height="16" />
              <rect x="88" y="430" width="9" height="13" />
              <rect x="274" y="380" width="12" height="18" />
              <rect x="955" y="422" width="12" height="16" />
              <rect x="1170" y="396" width="9" height="14" />
            </g>
            <g className="arena-smoke" fill="#d8e0df" opacity="0.05">
              <ellipse cx="82" cy="316" rx="45" ry="18" />
              <ellipse cx="106" cy="285" rx="32" ry="13" />
              <ellipse cx="300" cy="300" rx="38" ry="16" />
              <ellipse cx="1180" cy="322" rx="42" ry="16" />
            </g>
          </g>
        )}

        {mode === 'town' && (
          <g className="arena-roofs" fill="var(--arena-tree)" opacity="0.7">
            <path d="M65 516 v-94 l55 -42 l54 42 v94 z" />
            <path d="M190 516 v-62 l46 -34 l44 34 v62 z" />
            <path d="M930 516 v-112 l60 -40 l57 40 v112 z" />
            <path d="M1060 516 v-72 l45 -32 l44 32 v72 z" />
            <g fill="var(--arena-accent)" opacity="0.42">
              <rect x="89" y="455" width="16" height="20" />
              <rect x="211" y="472" width="13" height="17" />
              <rect x="958" y="445" width="16" height="20" />
              <rect x="1082" y="470" width="13" height="17" />
            </g>
            <path d="M54 516 h110 M179 516 h120 M918 516 h124 M1049 516 h112" stroke="#0a1014" strokeWidth="8" />
          </g>
        )}

        {mode === 'hall' && (
          <g className="arena-hall" fill="var(--arena-ridge)" opacity="0.6">
            <path d="M90 516 v-290 l44 -50 l44 50 v290 h-34 v-262 l-10 -24 l-10 24 v262 z" />
            <path d="M1088 516 v-290 l44 -50 l44 50 v290 h-34 v-262 l-10 -24 l-10 24 v262 z" />
            <path d="M500 516 v-190 h280 v190 h-34 v-158 h-212 v158 z" opacity="0.55" />
            <g fill="var(--arena-accent)" opacity="0.32">
              <rect x="610" y="365" width="60" height="104" />
              <rect x="694" y="365" width="24" height="104" />
            </g>
          </g>
        )}

        <path
          className="arena-ground"
          d="M0 516 C140 493 260 527 390 512 C520 497 640 524 770 511 C900 498 1040 528 1280 505 L1280 720 L0 720 Z"
          fill="var(--arena-ground)"
        />
        <path
          className="arena-ground-glow"
          d="M0 527 C160 512 280 538 420 526 C560 514 680 540 810 526 C950 512 1090 540 1280 522"
          fill="none"
          stroke="var(--arena-accent)"
          strokeOpacity="0.2"
          strokeWidth="2"
        />
        <path
          className="arena-ground-dark"
          d="M0 638 C170 612 300 650 470 625 C640 600 760 642 930 618 C1070 598 1180 630 1280 613 L1280 720 L0 720 Z"
          fill="#060a0d"
          opacity="0.36"
        />
        <g className="arena-grass" stroke="var(--arena-tree)" strokeWidth="3" opacity="0.6">
          <path d="M66 578 l6 -22 l7 19 l5 -27 l6 30" />
          <path d="M230 594 l5 -18 l6 16 l5 -24 l5 26" />
          <path d="M940 586 l5 -20 l7 17 l5 -25 l6 28" />
          <path d="M1180 604 l6 -23 l6 20 l5 -28 l7 30" />
          <path d="M470 620 l4 -15 l6 13 l4 -21 l5 23" />
          <path d="M780 612 l5 -18 l6 16 l4 -23 l6 25" />
        </g>

        <g className="arena-fireflies">
          {FIREFLY_GROUPS.map((group, gi) => (
            <g className={`firefly-group firefly-${gi + 1}`} key={gi}>
              {group.map(([cx, cy], i) => (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={i % 3 === 0 ? 2.4 : 1.7}
                  fill={weather === 'ash' || mode === 'moor' ? '#f2dfc2' : accent}
                />
              ))}
            </g>
          ))}
        </g>
      </svg>

      <div className="arena-rays" />
      <div className="arena-mist mist-one" />
      <div className="arena-mist mist-two" />
      {weather ? <div className={`weather ${weather} arena-weather`} aria-hidden="true" /> : null}
      <div className="arena-foreground" />
      <span className="arena-place">{zone.name}</span>
    </div>
  );
}
