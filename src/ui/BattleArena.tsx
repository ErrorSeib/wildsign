import type { CSSProperties } from 'react';
import { darken, lighten, mix } from '../game/pixel';
import { hueGap, richScene, rotateHue } from '../game/palette';
import { timeOfDayLift } from '../game/console';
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

type Pt = [number, number];
const points = (pts: Pt[]): string => pts.map(([x, y]) => `${x},${y}`).join(' ');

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

/** A low-poly mountain made from a lit face and a shadowed face. */
function mountain(
  x: number,
  base: number,
  half: number,
  height: number,
  color: string,
  key: string,
  snow = false,
) {
  const peak: Pt = [x, base - height];
  return (
    <g key={key}>
      <polygon points={points([[x - half, base], peak, [x, base]])} fill={darken(color, 0.28)} />
      <polygon points={points([peak, [x + half, base], [x, base]])} fill={lighten(color, 0.12)} />
      <polygon
        points={points([
          [x - half * 0.32, base - height * 0.5],
          peak,
          [x + half * 0.18, base - height * 0.54],
          [x - half * 0.06, base - height * 0.36],
        ])}
        fill={mix(color, '#dce7ea', snow ? 0.46 : 0.12)}
        opacity={snow ? 0.82 : 0.45}
      />
    </g>
  );
}

/** A stacked faceted conifer, deliberately reading as geometry, not foliage. */
function conifer(x: number, base: number, h: number, w: number, color: string, key: string) {
  const tiers = [
    { y: base - h * 0.44, w: w, h: h * 0.42 },
    { y: base - h * 0.68, w: w * 0.78, h: h * 0.38 },
    { y: base - h * 0.9, w: w * 0.48, h: h * 0.3 },
  ];
  return (
    <g key={key}>
      <ellipse cx={x} cy={base + 5} rx={w * 0.7} ry={8} fill="#050b0d" opacity={0.42} />
      <rect x={x - 3} y={base - h * 0.24} width={6} height={h * 0.24} fill={darken(color, 0.55)} />
      {tiers.map((tier, i) => (
        <g key={i}>
          <polygon
            points={points([
              [x - tier.w, tier.y],
              [x, tier.y - tier.h],
              [x, tier.y],
            ])}
            fill={darken(color, 0.32)}
          />
          <polygon
            points={points([
              [x, tier.y - tier.h],
              [x + tier.w, tier.y],
              [x, tier.y],
            ])}
            fill={lighten(color, 0.1)}
          />
          <polygon
            points={points([
              [x - tier.w * 0.42, tier.y - tier.h * 0.42],
              [x, tier.y - tier.h],
              [x + tier.w * 0.08, tier.y - tier.h * 0.48],
            ])}
            fill={lighten(color, 0.28)}
            opacity={0.6}
          />
        </g>
      ))}
    </g>
  );
}

/** A faceted monolith with a lit eastern face and a deep shadow face. */
function monolith(x: number, base: number, h: number, w: number, color: string, key: string) {
  const top: Pt = [x + w * 0.16, base - h];
  return (
    <g key={key}>
      <ellipse cx={x} cy={base + 4} rx={w * 1.3} ry={9} fill="#050b0d" opacity={0.45} />
      <polygon
        points={points([
          [x - w, base],
          [x - w * 0.72, base - h * 0.78],
          top,
          [x + w * 0.1, base - h * 0.9],
          [x, base],
        ])}
        fill={darken(color, 0.3)}
      />
      <polygon
        points={points([
          [x, base],
          [x + w * 0.1, base - h * 0.9],
          top,
          [x + w * 1.08, base - h * 0.34],
          [x + w * 0.68, base],
        ])}
        fill={lighten(color, 0.16)}
      />
      <polygon
        points={points([
          [x - w * 0.5, base - h * 0.46],
          [x, base - h * 0.62],
          [x + w * 0.16, base - h * 0.38],
        ])}
        fill={mix(color, '#e7f1eb', 0.28)}
        opacity={0.5}
      />
    </g>
  );
}

function house(
  x: number,
  base: number,
  w: number,
  h: number,
  wall: string,
  roof: string,
  accent: string,
  key: string,
) {
  const eave = base - h;
  const ridge: Pt = [x, eave - h * 0.42];
  return (
    <g key={key}>
      <ellipse cx={x} cy={base + 5} rx={w * 0.8} ry={8} fill="#050b0d" opacity={0.4} />
      <polygon
        points={points([[x - w, base], [x - w, eave], [x, eave - h * 0.06], [x, base]])}
        fill={darken(wall, 0.18)}
      />
      <polygon
        points={points([[x, base], [x, eave - h * 0.06], [x + w, eave], [x + w, base]])}
        fill={lighten(wall, 0.08)}
      />
      <polygon
        points={points([[x - w * 1.16, eave], ridge, [x + w * 1.16, eave]])}
        fill={darken(roof, 0.28)}
      />
      <polygon
        points={points([ridge, [x + w * 1.16, eave], [x + w * 0.22, eave - 4]])}
        fill={lighten(roof, 0.12)}
      />
      <polygon
        points={points([[x - w * 0.72, eave], [x - w * 0.72, base], [x - w * 0.26, base], [x - w * 0.26, eave]])}
        fill="#120e0b"
      />
      <polygon
        points={points([[x + w * 0.22, eave + 18], [x + w * 0.22, eave + 44], [x + w * 0.56, eave + 44], [x + w * 0.56, eave + 18]])}
        fill={accent}
        opacity={0.42}
      />
    </g>
  );
}

function factory(
  x: number,
  base: number,
  w: number,
  h: number,
  color: string,
  accent: string,
  key: string,
) {
  const top = base - h;
  return (
    <g key={key}>
      <ellipse cx={x} cy={base + 5} rx={w * 0.9} ry={9} fill="#050b0d" opacity={0.4} />
      <polygon
        points={points([[x - w, base], [x - w, top + 18], [x - w * 0.7, top], [x, top + 14], [x, base]])}
        fill={darken(color, 0.28)}
      />
      <polygon
        points={points([[x, base], [x, top + 14], [x + w * 0.58, top + 2], [x + w, top + 26], [x + w, base]])}
        fill={lighten(color, 0.06)}
      />
      <rect x={x + w * 0.2} y={top - h * 0.35} width={w * 0.22} height={h * 0.5} fill={darken(color, 0.5)} />
      <rect x={x + w * 0.2} y={top - h * 0.35} width={w * 0.08} height={h * 0.5} fill={darken(color, 0.66)} />
      <g fill={accent} opacity={0.42}>
        <rect x={x - w * 0.56} y={top + 34} width={w * 0.2} height={16} />
        <rect x={x - w * 0.56} y={top + 66} width={w * 0.2} height={12} />
        <rect x={x + w * 0.42} y={top + 46} width={w * 0.16} height={14} />
      </g>
    </g>
  );
}

function column(x: number, base: number, h: number, color: string, key: string) {
  const w = 28;
  return (
    <g key={key}>
      <ellipse cx={x} cy={base + 4} rx={30} ry={8} fill="#050b0d" opacity={0.42} />
      <polygon
        points={points([[x - w, base], [x - w, base - h], [x - w * 0.25, base - h - 14], [x, base]])}
        fill={darken(color, 0.3)}
      />
      <polygon
        points={points([[x, base], [x - w * 0.25, base - h - 14], [x + w * 0.55, base - h], [x + w, base]])}
        fill={lighten(color, 0.12)}
      />
      <polygon
        points={points([[x - w * 1.35, base - h + 8], [x + w * 1.3, base - h + 8], [x + w * 1.05, base - h - 10], [x - w * 0.95, base - h - 10]])}
        fill={lighten(color, 0.18)}
      />
    </g>
  );
}

function grassTuft(x: number, base: number, color: string, key: string) {
  return (
    <g key={key} fill={color} opacity={0.62}>
      <polygon points={points([[x - 12, base], [x - 3, base - 30], [x + 1, base - 7], [x + 4, base - 36], [x + 9, base - 6], [x + 17, base - 24], [x + 12, base]])} />
      <polygon points={points([[x - 2, base], [x + 4, base - 23], [x + 7, base]])} fill={lighten(color, 0.3)} opacity={0.7} />
    </g>
  );
}

export function BattleArena({ zone, accent, shade, weather, calm, trainer }: Props) {
  const mode = modeOf(zone);
  // 0.76.58: the painted backdrop goes onto the rich palette, one step behind the creature in
  // saturation and a little lighter, so the creature is the brightest thing on screen.
  const rock = richScene(zone.palette.wall);
  const tree = richScene(zone.palette.tree);
  const groundAlt = richScene(zone.palette.groundAlt);
  const wall = richScene(zone.palette.wall);
  // A green creature on a green field is one green on green: when the foe's hue sits on the ground's
  // hue, turn the ground away from it. The composition does not change, only the colour.
  const groundBase = richScene(zone.palette.ground);
  const ground = hueGap(groundBase, accent) < 45 ? rotateHue(groundBase, 150) : groundBase;
  // 0.76.59: the same rule for the top of the frame, so a creature is separated from the scene at
  // both ends and not only at the floor.
  const skyBase = richScene(zone.palette.sky);
  // 0.76.60: turning the sky away from the foe separated it, but the zone sky is so dark that the top
  // of the frame lost its colour. Lift the lightness so the hue still reads, after the turn.
  const turnedSky = hueGap(skyBase, accent) < 45 ? rotateHue(skyBase, 150) : skyBase;
  const sky = lighten(turnedSky, timeOfDayLift());
  const style = {
    '--arena-sky': sky,
    '--arena-accent': accent,
    '--arena-shade': shade,
    '--arena-ground': ground,
    '--arena-ground-alt': groundAlt,
    '--arena-tree': tree,
    '--arena-ridge': wall,
  } as CSSProperties;
  // Forest ridges are mossy, moor ridges are stone, forge ridges are sooty.
  const ridge =
    mode === 'forest'
      ? mix(tree, rock, 0.48)
      : mode === 'moor'
        ? mix(rock, '#5d6663', 0.32)
        : mode === 'forge'
          ? mix(rock, '#604b40', 0.34)
          : mode === 'town'
            ? mix(tree, wall, 0.52)
            : mix(wall, '#686b68', 0.3);
  // The ridge line behind the creature follows the sky.
  const ridgeShown = hueGap(ridge, accent) < 45 ? rotateHue(ridge, 150) : ridge;
  const warm = mix(accent, '#ffd58a', 0.38);
  const cold = mix(accent, '#a6d7e8', 0.36);

  return (
    <div
      className={`battle-arena mode-${mode}${weather ? ` weather-${weather}` : ''}${
        calm > 0 ? ' calm' : ''
      }${trainer ? ' trainer-arena' : ''}`}
      style={style}
      aria-hidden="true"
    >
      <svg className="arena-art" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="arena-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={darken(sky, 0.25)} />
            <stop offset="52%" stopColor={mix(sky, shade, 0.52)} />
            <stop offset="100%" stopColor={mix(ground, shade, 0.7)} />
          </linearGradient>
          <radialGradient id="arena-sun-grad">
            <stop offset="0%" stopColor={accent} stopOpacity="0.42" />
            <stop offset="38%" stopColor={accent} stopOpacity="0.12" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="arena-ground-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lighten(ground, 0.1)} />
            <stop offset="100%" stopColor={darken(ground, 0.28)} />
          </linearGradient>
        </defs>

        <rect width="1280" height="720" fill="url(#arena-sky-grad)" />
        <g className="arena-stars" fill="#eef6ff" opacity="0.7">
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

        <ellipse cx="1010" cy="130" rx="270" ry="220" fill="url(#arena-sun-grad)" />
        <polygon points={points([[1010, 42], [1042, 82], [1042, 170], [1010, 206], [978, 170], [978, 82]])} fill={accent} opacity="0.2" />
        <polygon points={points([[1010, 60], [1028, 88], [1028, 162], [1010, 188], [996, 162], [996, 88]])} fill={lighten(accent, 0.25)} opacity="0.35" />

        {/* The horizon is a chain of cut planes rather than a smooth gradient ridge. */}
        <g className="arena-ridge ridge-far">
          {mountain(70, 430, 180, 132, mix(ridgeShown, shade, 0.46), 'fm1', true)}
          {mountain(255, 438, 210, 184, mix(ridgeShown, shade, 0.36), 'fm2', true)}
          {mountain(475, 432, 170, 110, mix(ridgeShown, shade, 0.48), 'fm3', true)}
          {mountain(700, 440, 220, 160, mix(ridgeShown, shade, 0.34), 'fm4', true)}
          {mountain(940, 438, 200, 122, mix(ridgeShown, shade, 0.44), 'fm5', true)}
          {mountain(1160, 432, 190, 176, mix(ridgeShown, shade, 0.32), 'fm6', true)}
        </g>
        <g className="arena-ridge ridge-mid">
          {mountain(-20, 478, 220, 92, mix(ridgeShown, shade, 0.24), 'mm1')}
          {mountain(250, 482, 250, 126, mix(ridgeShown, ground, 0.3), 'mm2')}
          {mountain(540, 480, 230, 82, mix(ridgeShown, shade, 0.2), 'mm3')}
          {mountain(840, 482, 260, 118, mix(ridgeShown, ground, 0.26), 'mm4')}
          {mountain(1160, 478, 240, 88, mix(ridgeShown, shade, 0.24), 'mm5')}
        </g>

        {mode === 'forest' ? (
          <g className="arena-forest">
            {conifer(48, 494, 154, 44, tree, 't1')}
            {conifer(150, 486, 112, 32, mix(tree, ground, 0.18), 't2')}
            {conifer(236, 500, 82, 26, tree, 't3')}
            {conifer(354, 486, 132, 36, mix(tree, ground, 0.1), 't7')}
            {conifer(442, 496, 78, 24, tree, 't8')}
            {conifer(812, 494, 88, 26, mix(tree, ground, 0.16), 't9')}
            {conifer(894, 484, 124, 34, tree, 't10')}
            {conifer(1054, 500, 96, 28, tree, 't4')}
            {conifer(1158, 488, 142, 38, mix(tree, ground, 0.14), 't5')}
            {conifer(1248, 498, 118, 32, tree, 't6')}
            <g fill={mix(rock, ground, 0.5)} opacity="0.8">
              <polygon points={points([[370, 500], [394, 460], [420, 500], [402, 508]])} />
              <polygon points={points([[890, 502], [910, 472], [930, 502], [914, 508]])} />
            </g>
          </g>
        ) : null}

        {mode === 'moor' ? (
          <g className="arena-moor">
            {monolith(112, 500, 238, 34, rock, 'm1')}
            {monolith(238, 496, 144, 24, mix(rock, ground, 0.18), 'm2')}
            {monolith(1064, 500, 196, 30, mix(rock, ground, 0.12), 'm3')}
            {monolith(1190, 502, 262, 38, rock, 'm4')}
            <g fill={mix(ground, rock, 0.35)}>
              <polygon points={points([[420, 500], [466, 472], [504, 500], [462, 512]])} />
              <polygon points={points([[790, 506], [834, 480], [870, 506], [830, 516]])} />
            </g>
          </g>
        ) : null}

        {mode === 'forge' ? (
          <g className="arena-forge">
            {factory(82, 500, 100, 172, wall, warm, 'f1')}
            {factory(258, 500, 76, 112, mix(wall, ground, 0.18), warm, 'f2')}
            {factory(1064, 502, 92, 146, mix(wall, ground, 0.12), warm, 'f3')}
            {factory(1210, 500, 100, 198, wall, warm, 'f4')}
            <g fill={warm} opacity="0.24">
              <rect x="70" y="330" width="16" height="80" />
              <rect x="1190" y="302" width="20" height="104" />
            </g>
            <g className="arena-smoke" fill="#d8e0df" opacity="0.08">
              <ellipse cx="92" cy="300" rx="56" ry="20" />
              <ellipse cx="120" cy="264" rx="38" ry="15" />
              <ellipse cx="1210" cy="276" rx="48" ry="17" />
            </g>
          </g>
        ) : null}

        {mode === 'town' ? (
          <g className="arena-town">
            {house(96, 504, 84, 128, wall, tree, warm, 'h1')}
            {house(248, 500, 66, 92, mix(wall, ground, 0.2), tree, warm, 'h2')}
            {house(1050, 502, 74, 104, mix(wall, ground, 0.12), tree, warm, 'h3')}
            {house(1212, 506, 92, 146, wall, tree, warm, 'h4')}
            <g fill={mix(ground, pathColor(ground), 0.5)} opacity="0.55">
              <polygon points={points([[160, 504], [220, 492], [236, 504], [176, 516]])} />
              <polygon points={points([[1080, 508], [1134, 496], [1148, 508], [1094, 520]])} />
            </g>
          </g>
        ) : null}

        {mode === 'hall' ? (
          <g className="arena-hall">
            {column(88, 504, 286, wall, 'c1')}
            {column(1194, 504, 286, mix(wall, ground, 0.14), 'c2')}
            <g fill={mix(wall, shade, 0.3)} opacity="0.72">
              <polygon points={points([[180, 500], [500, 430], [550, 500], [220, 500]])} />
              <polygon points={points([[1100, 500], [780, 430], [730, 500], [1060, 500]])} />
            </g>
            <g fill={warm} opacity="0.2">
              <polygon points={points([[604, 352], [676, 352], [690, 472], [590, 472]])} />
              <polygon points={points([[706, 390], [744, 390], [750, 472], [700, 472]])} />
            </g>
          </g>
        ) : null}

        {/* Three perspective shelves make the floor read as a valley, not a wall. */}
        <g className="arena-ground">
          <polygon points={points([[0, 470], [1280, 470], [1280, 720], [0, 720]])} fill={mix(ground, shade, 0.28)} />
          <polygon points={points([[0, 478], [1280, 466], [1280, 520], [0, 526]])} fill={lighten(ground, 0.06)} />
          <polygon points={points([[0, 500], [640, 472], [1280, 488], [1280, 720], [0, 720]])} fill="url(#arena-ground-grad)" />
          <polygon points={points([[0, 510], [390, 486], [780, 506], [1280, 500], [1280, 720], [0, 720]])} fill={mix(ground, groundAlt, 0.38)} />
          <polygon points={points([[0, 552], [420, 518], [810, 540], [1280, 522], [1280, 720], [0, 720]])} fill={darken(ground, 0.16)} />
          <polygon points={points([[0, 470], [340, 470], [1280, 510], [1280, 522], [420, 486], [0, 486]])} fill={lighten(ground, 0.16)} opacity="0.5" />
          <polygon points={points([[520, 492], [690, 474], [814, 720], [418, 720]])} fill={mix(ground, pathColor(ground), 0.48)} />
          <polygon points={points([[596, 492], [690, 474], [814, 720], [628, 720]])} fill={lighten(mix(ground, pathColor(ground), 0.48), 0.14)} />
          <polygon points={points([[0, 640], [1280, 612], [1280, 720], [0, 720]])} fill="#050a0b" opacity="0.3" />
        </g>

        <g className="arena-grass">
          {grassTuft(96, 516, tree, 'gt1')}
          {grassTuft(330, 528, tree, 'gt2')}
          {grassTuft(930, 522, tree, 'gt3')}
          {grassTuft(1180, 530, tree, 'gt4')}
          {grassTuft(540, 550, mix(tree, ground, 0.2), 'gt5')}
          {grassTuft(760, 544, mix(tree, ground, 0.25), 'gt6')}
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

        <g className="arena-clouds" fill={cold} opacity="0.06">
          <polygon points={points([[-120, 200], [70, 188], [110, 206], [300, 198], [330, 216], [160, 224]])} />
          <polygon points={points([[820, 238], [1010, 226], [1130, 242], [1080, 262], [880, 258]])} />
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

/** A slightly brighter sibling of the ground colour, for the central path. */
function pathColor(ground: string): string {
  return mix(ground, '#cdbb95', 0.58);
}
