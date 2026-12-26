import type { DiagramSpec } from '../types/amc8';

interface GeometryDiagramProps {
  spec: DiagramSpec;
}

export function GeometryDiagram({ spec }: GeometryDiagramProps) {
  if (spec.type === 'right-triangle') {
    return (
      <svg viewBox="0 0 260 175" className="diagram-svg" aria-label="Right triangle diagram">
        <polygon
          points="55,140 205,140 55,35"
          fill="#FFF1F2"
          stroke="#0F172A"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Right-angle square */}
        <polyline
          points="55,124 71,124 71,140"
          fill="none"
          stroke="#E11D48"
          strokeWidth="2"
        />
        <text x="36" y="92" className="svg-label" textAnchor="middle">
          {spec.a}
        </text>
        <text x="130" y="160" className="svg-label" textAnchor="middle">
          {spec.b}
        </text>
        <text
          x="145"
          y="78"
          className={`svg-label ${spec.highlight === 'c' ? 'svg-highlight' : ''}`}
          textAnchor="middle"
        >
          {spec.c}
        </text>
      </svg>
    );
  }

  if (spec.type === 'similar-triangles') {
    return (
      <svg viewBox="0 0 320 170" className="diagram-svg" aria-label="Similar triangles diagram">
        {/* Small triangle */}
        <polygon
          points="25,135 95,135 55,75"
          fill="#EFF6FF"
          stroke="#2563EB"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line x1="55" y1="75" x2="55" y2="135" stroke="#2563EB" strokeDasharray="4 3" strokeWidth="1.6" />
        <text x="60" y="153" className="svg-label" textAnchor="middle">{spec.smallBase}</text>
        <text x="67" y="112" className="svg-label-sm">{spec.smallHeight}</text>

        {/* Similarity symbol */}
        <text x="128" y="112" className="svg-label" textAnchor="middle">~</text>

        {/* Large triangle */}
        <polygon
          points="160,135 295,135 220,25"
          fill="#FFF1F2"
          stroke="#E11D48"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line x1="220" y1="25" x2="220" y2="135" stroke="#E11D48" strokeDasharray="4 3" strokeWidth="1.6" />
        <text x="228" y="153" className="svg-label" textAnchor="middle">{spec.largeBase}</text>
        <text x="232" y="88" className="svg-label svg-highlight">{spec.largeHeight}</text>
      </svg>
    );
  }

  if (spec.type === 'circle-in-square') {
    return (
      <svg viewBox="0 0 220 190" className="diagram-svg" aria-label="Circle inscribed in a square">
        <rect
          x="50"
          y="25"
          width="120"
          height="120"
          fill={spec.shaded === 'corners' ? '#FECDD3' : '#FFFFFF'}
          stroke="#0F172A"
          strokeWidth="2.4"
        />
        <circle
          cx="110"
          cy="85"
          r="60"
          fill={spec.shaded === 'circle' ? '#FECDD3' : '#FFFFFF'}
          stroke="#E11D48"
          strokeWidth="2.2"
        />
        <text x="110" y="168" className="svg-label" textAnchor="middle">
          side = {spec.side}
        </text>
      </svg>
    );
  }

  if (spec.type === 'sector') {
    const cx = 120;
    const cy = 115;
    const r = 72;
    const rad = (spec.angle * Math.PI) / 180;
    const x2 = cx + r * Math.cos(-rad);
    const y2 = cy + r * Math.sin(-rad);
    const largeArc = spec.angle > 180 ? 1 : 0;
    const d = `M ${cx} ${cy} L ${cx + r} ${cy} A ${r} ${r} 0 ${largeArc} 0 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
    return (
      <svg viewBox="0 0 240 160" className="diagram-svg" aria-label="Circular sector diagram">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1.5" />
        <path d={d} fill="#FFE4E6" stroke="#E11D48" strokeWidth="2.4" strokeLinejoin="round" />
        <text x={cx + 36} y={cy + 18} className="svg-label-sm" textAnchor="middle">
          r = {spec.radius}
        </text>
        <text x={cx + 24} y={cy - 12} className="svg-label-sm svg-highlight">
          {spec.angle}°
        </text>
      </svg>
    );
  }

  if (spec.type === 'polygon-angles') {
    const cx = 120;
    const cy = 88;
    const r = 64;
    const pts: string[] = [];
    for (let i = 0; i < spec.sides; i++) {
      const a = (2 * Math.PI * i) / spec.sides - Math.PI / 2;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return (
      <svg viewBox="0 0 240 175" className="diagram-svg" aria-label="Regular polygon diagram">
        <polygon
          points={pts.join(' ')}
          fill="#FFF1F2"
          stroke="#0F172A"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <text x={cx} y={cy + 6} className="svg-label" textAnchor="middle">
          {spec.sides}-gon
        </text>
        <text x={cx} y={cy - r + 24} className="svg-label-sm svg-highlight" textAnchor="middle">
          {spec.label}
        </text>
      </svg>
    );
  }

  if (spec.type === 'rect-prism') {
    return (
      <svg viewBox="0 0 270 175" className="diagram-svg" aria-label="Rectangular prism diagram">
        {/* Back edges */}
        <line x1="95" y1="35" x2="95" y2="105" stroke="#94A3B8" strokeDasharray="4 3" strokeWidth="1.5" />
        <line x1="95" y1="105" x2="215" y2="105" stroke="#94A3B8" strokeDasharray="4 3" strokeWidth="1.5" />
        <line x1="55" y1="135" x2="95" y2="105" stroke="#94A3B8" strokeDasharray="4 3" strokeWidth="1.5" />
        {/* Front face */}
        <rect x="55" y="65" width="120" height="70" fill="#FFF1F2" fillOpacity="0.6" stroke="#0F172A" strokeWidth="2.2" />
        {/* Top face */}
        <polygon points="55,65 95,35 215,35 175,65" fill="#FFE4E6" fillOpacity="0.6" stroke="#0F172A" strokeWidth="2.2" />
        {/* Side face */}
        <polygon points="175,65 215,35 215,105 175,135" fill="#FECDD3" fillOpacity="0.5" stroke="#0F172A" strokeWidth="2.2" />
        <text x="115" y="154" className="svg-label" textAnchor="middle">l = {spec.l}</text>
        <text x="208" y="132" className="svg-label-sm">w = {spec.w}</text>
        <text x="34" y="105" className="svg-label-sm" textAnchor="middle">h = {spec.h}</text>
      </svg>
    );
  }

  if (spec.type === 'venn') {
    return (
      <svg viewBox="0 0 300 175" className="diagram-svg" aria-label="Venn diagram">
        <rect x="14" y="12" width="272" height="150" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.6" />
        <circle cx="115" cy="92" r="52" fill="#059669" fillOpacity="0.16" stroke="#059669" strokeWidth="2.2" />
        <circle cx="185" cy="92" r="52" fill="#2563EB" fillOpacity="0.16" stroke="#2563EB" strokeWidth="2.2" />
        <text x="95" y="34" className="svg-label-sm" textAnchor="middle" fill="#059669">{spec.labelA}</text>
        <text x="205" y="34" className="svg-label-sm" textAnchor="middle" fill="#2563EB">{spec.labelB}</text>
        <text x="90" y="96" className="svg-label" textAnchor="middle">{spec.onlyA}</text>
        <text x="150" y="96" className="svg-label svg-highlight" textAnchor="middle">{spec.both}</text>
        <text x="210" y="96" className="svg-label" textAnchor="middle">{spec.onlyB}</text>
        {spec.outside !== undefined && (
          <text x="255" y="150" className="svg-label-sm" textAnchor="middle">
            neither: {spec.outside}
          </text>
        )}
      </svg>
    );
  }

  if (spec.type === 'grid-paths') {
    const cell = 32;
    const padX = 40;
    const padY = 26;
    const w = spec.cols * cell;
    const h = spec.rows * cell;
    return (
      <svg
        viewBox={`0 0 ${w + padX * 2} ${h + padY * 2}`}
        className="diagram-svg"
        aria-label="Grid path counting diagram"
      >
        {Array.from({ length: spec.cols + 1 }, (_, i) => (
          <line
            key={`v-${i}`}
            x1={padX + i * cell}
            y1={padY}
            x2={padX + i * cell}
            y2={padY + h}
            stroke="#334155"
            strokeWidth="1.8"
          />
        ))}
        {Array.from({ length: spec.rows + 1 }, (_, j) => (
          <line
            key={`h-${j}`}
            x1={padX}
            y1={padY + j * cell}
            x2={padX + w}
            y2={padY + j * cell}
            stroke="#334155"
            strokeWidth="1.8"
          />
        ))}
        <circle cx={padX} cy={padY + h} r="5.5" fill="#059669" />
        <text x={padX - 16} y={padY + h + 5} className="svg-label" fill="#059669">A</text>
        <circle cx={padX + w} cy={padY} r="5.5" fill="#E11D48" />
        <text x={padX + w + 10} y={padY + 5} className="svg-label" fill="#E11D48">B</text>
      </svg>
    );
  }

  // coordinate-triangle
  const maxCoord = 9;
  const step = 20;
  const ox = 32;
  const oy = 185;
  const toSvg = ([x, y]: [number, number]): [number, number] => [ox + x * step, oy - y * step];
  const pts = spec.points.map(toSvg);

  return (
    <svg viewBox="0 0 240 210" className="diagram-svg" aria-label="Coordinate plane triangle">
      {/* Light grid */}
      {Array.from({ length: maxCoord + 1 }, (_, i) => (
        <g key={i}>
          <line x1={ox + i * step} y1={oy} x2={ox + i * step} y2={oy - maxCoord * step} stroke="#E2E8F0" strokeWidth="1" />
          <line x1={ox} y1={oy - i * step} x2={ox + maxCoord * step} y2={oy - i * step} stroke="#E2E8F0" strokeWidth="1" />
        </g>
      ))}
      {/* Axes */}
      <line x1={ox} y1={oy} x2={ox + maxCoord * step + 8} y2={oy} stroke="#334155" strokeWidth="2" />
      <line x1={ox} y1={oy} x2={ox} y2={oy - maxCoord * step - 8} stroke="#334155" strokeWidth="2" />
      <polygon
        points={pts.map(([x, y]) => `${x},${y}`).join(' ')}
        fill="#FFE4E6"
        fillOpacity="0.65"
        stroke="#E11D48"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      {pts.map(([x, y], idx) => (
        <g key={idx}>
          <circle cx={x} cy={y} r="4" fill="#0F172A" />
          <text
            x={x + (idx === 1 ? 8 : idx === 0 ? -12 : 0)}
            y={y + (idx === 2 ? -8 : 15)}
            className="svg-label-sm"
            textAnchor="middle"
          >
            {spec.labels[idx]}
          </text>
        </g>
      ))}
    </svg>
  );
}
