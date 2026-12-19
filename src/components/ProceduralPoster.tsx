import { useMemo } from 'react';
import type { ProceduralPosterSpec } from '../types/cinema';

interface ProceduralPosterProps {
  movie: ProceduralPosterSpec;
  orientation?: 'portrait' | 'landscape';
  className?: string;
  compact?: boolean;
  showCaption?: boolean;
}

/** Deterministic PRNG seeded from movie identity so every poster is unique */
function createSeededRandom(seedStr: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function ProceduralPoster({
  movie,
  orientation = 'portrait',
  className = '',
  compact = false,
  showCaption = true,
}: ProceduralPosterProps) {
  const isLandscape = orientation === 'landscape';
  const viewW = isLandscape ? 480 : 300;
  const viewH = isLandscape ? 300 : 400;
  const uid = `pp-${movie.id}-${orientation}`;

  const seed = useMemo(() => {
    const rand = createSeededRandom(`${movie.id}|${movie.primaryMood}|${movie.colorStart}|${movie.colorEnd}`);
    return {
      cx: viewW * (0.34 + rand() * 0.34),
      cy: viewH * (0.34 + rand() * 0.28),
      angle: -28 + rand() * 56,
      offsetA: rand(),
      offsetB: rand(),
      offsetC: rand(),
      ringCount: 4 + Math.floor(rand() * 3),
      lineCount: 7 + Math.floor(rand() * 5),
      splitRatio: 0.38 + rand() * 0.24,
      waveAmp: 12 + rand() * 14,
      wavePhase: rand() * Math.PI * 2,
      spotSpread: 0.42 + rand() * 0.32,
      monoRatio: 0.22 + rand() * 0.16,
    };
  }, [movie.id, movie.primaryMood, movie.colorStart, movie.colorEnd, viewW, viewH]);

  const ink = '#EDE8DF';
  const inkSoft = 'rgba(237, 232, 223, 0.56)';
  const inkFaint = 'rgba(237, 232, 223, 0.18)';
  const accent = '#C84B31';
  const moodCode = movie.moodCode;

  const renderMotif = () => {
    switch (movie.posterMotif) {
      case 'aperture': {
        const radii = Array.from({ length: seed.ringCount }, (_, i) => {
          const base = Math.min(viewW, viewH) * 0.13;
          return base + i * (Math.min(viewW, viewH) * 0.088);
        });
        return (
          <g className="transition-transform duration-700 ease-out group-hover/poster:scale-[1.035]" style={{ transformOrigin: `${seed.cx}px ${seed.cy}px` }}>
            {/* Base offset disc */}
            <circle
              cx={seed.cx + (seed.offsetA - 0.5) * 26}
              cy={seed.cy + (seed.offsetB - 0.5) * 22}
              r={radii[radii.length - 1] * 0.88}
              fill={movie.colorEnd}
              fillOpacity="0.28"
            />
            {/* Concentric aperture rings */}
            {radii.map((r, i) => {
              const driftX = (i - radii.length / 2) * (seed.offsetA - 0.5) * 14;
              const driftY = (i - radii.length / 2) * (seed.offsetB - 0.5) * 10;
              return (
                <circle
                  key={i}
                  cx={seed.cx + driftX}
                  cy={seed.cy + driftY}
                  r={r}
                  fill="none"
                  stroke={i === 1 ? ink : i === 2 ? movie.colorEnd : inkSoft}
                  strokeWidth={i === 0 ? 2 : i === 1 ? 1.2 : 0.8}
                  strokeDasharray={i % 2 === 1 ? 'none' : '4 4'}
                  className="transition-transform duration-700 ease-out group-hover/poster:translate-x-[3px]"
                  style={{
                    transform: i % 2 === 0 ? 'translate(0,0)' : undefined,
                  }}
                />
              );
            })}
            {/* Crisp focal shutter core */}
            <circle cx={seed.cx} cy={seed.cy} r={Math.min(viewW, viewH) * 0.095} fill={movie.colorEnd} />
            <circle cx={seed.cx} cy={seed.cy} r={Math.min(viewW, viewH) * 0.042} fill="#0E0D0B" />
            <line
              x1={seed.cx - 56}
              y1={seed.cy}
              x2={seed.cx + 56}
              y2={seed.cy}
              stroke={ink}
              strokeWidth="0.7"
              strokeOpacity="0.65"
            />
            <line
              x1={seed.cx}
              y1={seed.cy - 56}
              x2={seed.cx}
              y2={seed.cy + 56}
              stroke={ink}
              strokeWidth="0.7"
              strokeOpacity="0.65"
            />
          </g>
        );
      }

      case 'blinds': {
        const slats = seed.lineCount + 3;
        const angle = seed.angle > 0 ? 14 + (seed.angle % 18) : -14 + (seed.angle % 18);
        return (
          <g>
            {/* Glowing doorway rectangle behind noir slats */}
            <rect
              x={viewW * (0.2 + seed.offsetA * 0.22)}
              y={viewH * 0.14}
              width={viewW * 0.44}
              height={viewH * 0.62}
              fill={movie.colorEnd}
              fillOpacity="0.82"
              className="transition-transform duration-700 ease-out group-hover/poster:-translate-x-1.5"
            />
            {/* Silhouette circle offset inside window */}
            <circle
              cx={viewW * (0.42 + seed.offsetB * 0.16)}
              cy={viewH * (0.42 + seed.offsetC * 0.12)}
              r={Math.min(viewW, viewH) * 0.16}
              fill="#0E0D0B"
              fillOpacity="0.85"
              className="transition-transform duration-700 ease-out group-hover/poster:translate-x-1.5"
            />
            {/* Diagonal venetian blinds */}
            <g transform={`rotate(${angle} ${viewW / 2} ${viewH / 2})`}>
              {Array.from({ length: slats }, (_, i) => {
                const y = -80 + i * ((viewH + 160) / slats);
                const thick = 8 + ((i + Math.round(seed.offsetA * 5)) % 4) * 3.5;
                return (
                  <rect
                    key={i}
                    x={-120}
                    y={y}
                    width={viewW + 240}
                    height={thick}
                    fill={movie.colorStart}
                    fillOpacity="0.92"
                    className="transition-transform duration-700 ease-out group-hover/poster:translate-y-1"
                  />
                );
              })}
            </g>
            {/* Single thin horizontal highlight rule */}
            <line
              x1={22}
              y1={viewH * 0.56}
              x2={viewW - 22}
              y2={viewH * 0.56}
              stroke={ink}
              strokeWidth="0.9"
              strokeOpacity="0.65"
            />
          </g>
        );
      }

      case 'spotlight': {
        const apexX = viewW * (0.28 + seed.offsetA * 0.44);
        const apexY = viewH * 0.08;
        const baseLeft = apexX - viewW * seed.spotSpread * 0.65;
        const baseRight = apexX + viewW * seed.spotSpread * 0.65;
        const baseY = viewH * 0.86;
        return (
          <g>
            {/* Secondary ghost beam */}
            <polygon
              points={`${apexX},${apexY} ${baseLeft - 28},${baseY} ${baseRight + 28},${baseY}`}
              fill={movie.colorEnd}
              fillOpacity="0.16"
              className="transition-transform duration-700 ease-out group-hover/poster:translate-x-1"
            />
            {/* Primary tungsten beam cone */}
            <polygon
              points={`${apexX},${apexY} ${baseLeft},${baseY} ${baseRight},${baseY}`}
              fill={`url(#beam-${uid})`}
              className="transition-transform duration-700 ease-out group-hover/poster:-translate-x-1"
            />
            {/* Geometric stage floor plane */}
            <ellipse
              cx={apexX}
              cy={viewH * 0.78}
              rx={viewW * seed.spotSpread * 0.42}
              ry={12}
              fill="none"
              stroke={ink}
              strokeWidth="1"
              strokeOpacity="0.65"
            />
            <ellipse
              cx={apexX}
              cy={viewH * 0.78}
              rx={viewW * seed.spotSpread * 0.16}
              ry={5}
              fill={ink}
              fillOpacity="0.88"
            />
            {/* Lamp source pinpoint */}
            <circle cx={apexX} cy={apexY + 4} r={5} fill={ink} />
            <line
              x1={apexX}
              y1={0}
              x2={apexX}
              y2={apexY + 4}
              stroke={inkSoft}
              strokeWidth="1"
            />
            {/* Precision measurement tick lines */}
            <line x1={22} y1={viewH * 0.44} x2={viewW * 0.18} y2={viewH * 0.44} stroke={inkFaint} strokeWidth="1" />
            <line x1={viewW * 0.82} y1={viewH * 0.44} x2={viewW - 22} y2={viewH * 0.44} stroke={inkFaint} strokeWidth="1" />
          </g>
        );
      }

      case 'monolith': {
        const monoW = viewW * seed.monoRatio;
        const monoH = viewH * 0.56;
        const monoX = viewW * (0.28 + seed.offsetA * 0.34) - monoW * 0.5;
        const monoY = viewH * 0.16;
        return (
          <g>
            {/* Golden-ratio outer frame */}
            <rect
              x={monoX - 18}
              y={monoY + 18}
              width={monoW + 36}
              height={monoH - 36}
              fill="none"
              stroke={inkSoft}
              strokeWidth="0.9"
              className="transition-transform duration-700 ease-out group-hover/poster:translate-x-1.5 group-hover/poster:-translate-y-1.5"
            />
            {/* Stepped architectural monolith */}
            <rect
              x={monoX}
              y={monoY}
              width={monoW}
              height={monoH}
              fill={movie.colorEnd}
              className="transition-transform duration-700 ease-out group-hover/poster:-translate-x-1"
            />
            {/* Inner recessed threshold */}
            <rect
              x={monoX + monoW * 0.28}
              y={monoY + monoH * 0.32}
              width={monoW * 0.44}
              height={monoH * 0.68}
              fill="#0E0D0B"
            />
            {/* Thin vertical plumb line */}
            <line
              x1={monoX + monoW * 0.5}
              y1={0}
              x2={monoX + monoW * 0.5}
              y2={viewH}
              stroke={inkFaint}
              strokeWidth="0.8"
            />
            {/* Accent geometric square */}
            <rect
              x={monoX + monoW + 10}
              y={monoY + 4}
              width={18}
              height={18}
              fill={accent}
              fillOpacity="0.9"
            />
            {/* Steps at base */}
            {[0, 1, 2].map((s) => (
              <rect
                key={s}
                x={monoX - s * 16}
                y={monoY + monoH + s * 8}
                width={monoW + s * 32}
                height={5}
                fill={ink}
                fillOpacity={0.75 - s * 0.22}
              />
            ))}
          </g>
        );
      }

      case 'waves': {
        const waveRows = 9;
        return (
          <g>
            {/* Horizon sun/moon disc */}
            <circle
              cx={viewW * (0.34 + seed.offsetA * 0.36)}
              cy={viewH * 0.32}
              r={Math.min(viewW, viewH) * 0.19}
              fill={movie.colorEnd}
              fillOpacity="0.72"
              className="transition-transform duration-700 ease-out group-hover/poster:-translate-y-2"
            />
            {/* Layered Swiss sine wave bands */}
            {Array.from({ length: waveRows }, (_, i) => {
              const baseY = viewH * 0.34 + i * ((viewH * 0.58) / waveRows);
              const amp = seed.waveAmp * (0.7 + (i % 3) * 0.25);
              const phase = seed.wavePhase + i * 0.72;
              const pts: string[] = [];
              for (let x = -10; x <= viewW + 10; x += 12) {
                const y = baseY + Math.sin((x / viewW) * Math.PI * 2.2 + phase) * amp;
                pts.push(`${x === -10 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
              }
              const fillPath = `${pts.join(' ')} L${viewW + 10},${viewH + 10} L-10,${viewH + 10} Z`;
              return (
                <g
                  key={i}
                  className="transition-transform duration-700 ease-out group-hover/poster:translate-x-[4px]"
                >
                  <path
                    d={fillPath}
                    fill={i % 2 === 0 ? movie.colorStart : '#14120F'}
                    fillOpacity={0.28 + i * 0.06}
                  />
                  <path
                    d={pts.join(' ')}
                    fill="none"
                    stroke={i === 2 ? ink : i % 3 === 0 ? movie.colorEnd : inkSoft}
                    strokeWidth={i === 2 ? 1.5 : 0.9}
                    strokeOpacity={0.85 - i * 0.05}
                  />
                </g>
              );
            })}
          </g>
        );
      }

      case 'split-frame': {
        const splitX = viewW * seed.splitRatio;
        const circleR = Math.min(viewW, viewH) * 0.22;
        return (
          <g>
            {/* Left / Right contrasting architectural planes */}
            <rect x={0} y={0} width={splitX} height={viewH} fill={movie.colorStart} />
            <rect x={splitX} y={0} width={viewW - splitX} height={viewH} fill={movie.colorEnd} fillOpacity="0.62" />

            {/* Sliced geometric emblem straddling seam */}
            <clipPath id={`left-clip-${uid}`}>
              <rect x={0} y={0} width={splitX} height={viewH} />
            </clipPath>
            <clipPath id={`right-clip-${uid}`}>
              <rect x={splitX} y={0} width={viewW - splitX} height={viewH} />
            </clipPath>

            <g clipPath={`url(#left-clip-${uid})`} className="transition-transform duration-700 ease-out group-hover/poster:-translate-y-1.5">
              <circle cx={splitX} cy={viewH * 0.44} r={circleR} fill={movie.colorEnd} />
              <circle cx={splitX} cy={viewH * 0.44} r={circleR * 0.45} fill={ink} fillOpacity="0.88" />
            </g>
            <g clipPath={`url(#right-clip-${uid})`} className="transition-transform duration-700 ease-out group-hover/poster:translate-y-1.5">
              <circle cx={splitX} cy={viewH * 0.44 + 14} r={circleR} fill="#0E0D0B" />
              <circle cx={splitX} cy={viewH * 0.44 + 14} r={circleR * 0.55} fill="none" stroke={ink} strokeWidth="1.2" />
            </g>

            {/* Razor seam rule */}
            <line x1={splitX} y1={0} x2={splitX} y2={viewH} stroke={ink} strokeWidth="1.1" strokeOpacity="0.82" />
            {/* Counterbalance bars */}
            <rect x={22} y={viewH * 0.72} width={splitX - 38} height={2} fill={ink} fillOpacity="0.7" />
            <rect x={splitX + 16} y={viewH * 0.22} width={viewW - splitX - 38} height={2} fill="#0E0D0B" fillOpacity="0.72" />
          </g>
        );
      }

      case 'grid-echo': {
        const cols = 4;
        const rows = isLandscape ? 3 : 5;
        const padX = 28;
        const padY = 44;
        const cellW = (viewW - padX * 2) / cols;
        const cellH = (viewH - padY * 2 - 42) / rows;
        const hotCol = Math.floor(seed.offsetA * cols);
        const hotRow = Math.floor(seed.offsetB * rows);
        const warmCol = (hotCol + 2) % cols;
        const warmRow = (hotRow + 1) % rows;
        return (
          <g>
            {Array.from({ length: rows }, (_, r) =>
              Array.from({ length: cols }, (_, c) => {
                const x = padX + c * cellW;
                const y = padY + r * cellH;
                const isHot = r === hotRow && c === hotCol;
                const isWarm = r === warmRow && c === warmCol;
                return (
                  <g key={`${r}-${c}`}>
                    <rect
                      x={x + 4}
                      y={y + 4}
                      width={cellW - 8}
                      height={cellH - 8}
                      fill={isHot ? movie.colorEnd : isWarm ? accent : '#0E0D0B'}
                      fillOpacity={isHot ? 0.92 : isWarm ? 0.65 : 0.28}
                      stroke={isHot ? ink : inkFaint}
                      strokeWidth={isHot ? 1.2 : 0.75}
                      className="transition-transform duration-700 ease-out group-hover/poster:scale-[0.96]"
                      style={{ transformOrigin: `${x + cellW / 2}px ${y + cellH / 2}px` }}
                    />
                    {isHot && (
                      <circle
                        cx={x + cellW / 2}
                        cy={y + cellH / 2}
                        r={Math.min(cellW, cellH) * 0.16}
                        fill="#0E0D0B"
                      />
                    )}
                  </g>
                );
              })
            )}
            {/* Crosshair focus echo */}
            <line
              x1={padX + (hotCol + 0.5) * cellW}
              y1={0}
              x2={padX + (hotCol + 0.5) * cellW}
              y2={viewH}
              stroke={inkSoft}
              strokeWidth="0.6"
              strokeDasharray="3 4"
            />
            <line
              x1={0}
              y1={padY + (hotRow + 0.5) * cellH}
              x2={viewW}
              y2={padY + (hotRow + 0.5) * cellH}
              stroke={inkSoft}
              strokeWidth="0.6"
              strokeDasharray="3 4"
            />
          </g>
        );
      }

      case 'eclipse':
      default: {
        const mainR = Math.min(viewW, viewH) * 0.29;
        const offsetX = (seed.offsetA - 0.5) * 26;
        const offsetY = (seed.offsetB - 0.5) * 18;
        return (
          <g>
            {/* Outer corona halo */}
            <circle
              cx={seed.cx}
              cy={seed.cy}
              r={mainR * 1.48}
              fill={`url(#corona-${uid})`}
            />
            {/* Thin orbital rings */}
            <circle
              cx={seed.cx}
              cy={seed.cy}
              r={mainR * 1.24}
              fill="none"
              stroke={inkFaint}
              strokeWidth="0.8"
            />
            <circle
              cx={seed.cx}
              cy={seed.cy}
              r={mainR * 1.04}
              fill={movie.colorEnd}
              className="transition-transform duration-700 ease-out group-hover/poster:scale-[1.04]"
              style={{ transformOrigin: `${seed.cx}px ${seed.cy}px` }}
            />
            {/* Eclipsing dark foreground disc */}
            <circle
              cx={seed.cx + offsetX * 0.6 + 8}
              cy={seed.cy + offsetY * 0.6 - 5}
              r={mainR * 0.96}
              fill="#0E0D0B"
              className="transition-transform duration-700 ease-out group-hover/poster:-translate-x-1.5 group-hover/poster:translate-y-1"
            />
            {/* Rim sparkle line */}
            <line
              x1={seed.cx - mainR * 1.38}
              y1={seed.cy}
              x2={seed.cx + mainR * 1.38}
              y2={seed.cy}
              stroke={ink}
              strokeWidth="0.65"
              strokeOpacity="0.4"
            />
            {/* Horizon pin */}
            <circle
              cx={seed.cx + mainR * 1.24}
              cy={seed.cy}
              r={3}
              fill={ink}
            />
          </g>
        );
      }
    }
  };

  return (
    <div
      className={`group/poster relative overflow-hidden border border-[var(--rule-hairline)] bg-[#14120F] transition-colors duration-500 hover:border-[var(--rule-strong)] ${
        isLandscape ? 'aspect-[16/10]' : 'aspect-[3/4]'
      } ${className}`}
    >
      <svg
        viewBox={`0 0 ${viewW} ${viewH}`}
        className="h-full w-full block"
        role="img"
        aria-label={`ใบปิดกราฟิกเรื่อง ${movie.titleEn} (${movie.year})`}
      >
        <defs>
          <linearGradient id={`bg-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={movie.colorStart} />
            <stop offset="100%" stopColor="#0E0D0B" />
          </linearGradient>

          <radialGradient id={`vignette-${uid}`} cx="50%" cy="46%" r="72%">
            <stop offset="0%" stopColor="#0E0D0B" stopOpacity="0" />
            <stop offset="100%" stopColor="#0E0D0B" stopOpacity="0.62" />
          </radialGradient>

          <linearGradient id={`beam-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={ink} stopOpacity="0.72" />
            <stop offset="48%" stopColor={movie.colorEnd} stopOpacity="0.52" />
            <stop offset="100%" stopColor={movie.colorEnd} stopOpacity="0.06" />
          </linearGradient>

          <radialGradient id={`corona-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="42%" stopColor={movie.colorEnd} stopOpacity="0.58" />
            <stop offset="72%" stopColor={movie.colorEnd} stopOpacity="0.14" />
            <stop offset="100%" stopColor={movie.colorEnd} stopOpacity="0" />
          </radialGradient>

          <linearGradient id={`scrim-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0E0D0B" stopOpacity="0.46" />
            <stop offset="28%" stopColor="#0E0D0B" stopOpacity="0" />
            <stop offset="68%" stopColor="#0E0D0B" stopOpacity="0" />
            <stop offset="100%" stopColor="#0E0D0B" stopOpacity="0.88" />
          </linearGradient>

          <filter id={`grain-${uid}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>

        {/* Rich textured base */}
        <rect width={viewW} height={viewH} fill={`url(#bg-${uid})`} />

        {/* Architectural subtle motif layer */}
        {renderMotif()}

        {/* Darkroom vignette */}
        <rect width={viewW} height={viewH} fill={`url(#vignette-${uid})`} />

        {/* Bottom scrim for guaranteed contrast on micro-typography */}
        <rect width={viewW} height={viewH} fill={`url(#scrim-${uid})`} />

        {/* Poster print-paper grain overlay */}
        <rect
          width={viewW}
          height={viewH}
          filter={`url(#grain-${uid})`}
          opacity="0.08"
          style={{ mixBlendMode: 'overlay' }}
        />

        {/* Hairline inner archival border */}
        <rect
          x="10"
          y="10"
          width={viewW - 20}
          height={viewH - 20}
          fill="none"
          stroke={ink}
          strokeOpacity="0.22"
          strokeWidth="0.75"
        />

        {/* Top micro-typography */}
        {!compact && (
          <g fontFamily="'IBM Plex Mono', monospace" fill={ink} fontSize="8.5" letterSpacing="1.6">
            <text x="20" y="27" opacity="0.9">
              NO. {movie.catalogNo}
            </text>
            <text x={viewW - 20} y="27" textAnchor="end" opacity="0.78">
              M{moodCode} / {movie.year}
            </text>
          </g>
        )}

        {/* Bottom Swiss / Criterion poster typography */}
        {showCaption && !compact && (
          <g>
            <line
              x1="20"
              y1={viewH - 54}
              x2={viewW - 20}
              y2={viewH - 54}
              stroke={ink}
              strokeOpacity="0.28"
              strokeWidth="0.7"
            />
            <text
              x="20"
              y={viewH - 33}
              fill={ink}
              fontFamily="'Instrument Serif', Georgia, serif"
              fontStyle="italic"
              fontSize={isLandscape ? '24' : '19'}
              letterSpacing="0.2"
            >
              {movie.titleEn.length > 26 ? `${movie.titleEn.slice(0, 24)}…` : movie.titleEn}
            </text>
            <text
              x="20"
              y={viewH - 18}
              fill={ink}
              opacity="0.78"
              fontFamily="'IBM Plex Mono', monospace"
              fontSize="8"
              letterSpacing="1.4"
            >
              {movie.director.toUpperCase()}
            </text>
            <text
              x={viewW - 20}
              y={viewH - 18}
              textAnchor="end"
              fill={ink}
              opacity="0.78"
              fontFamily="'IBM Plex Mono', monospace"
              fontSize="8"
              letterSpacing="1.4"
            >
              {movie.durationMin}M
            </text>
          </g>
        )}

        {compact && (
          <g fontFamily="'IBM Plex Mono', monospace" fill={ink} fontSize="14" letterSpacing="2">
            <text x="20" y="34" opacity="0.9">
              {movie.catalogNo}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
