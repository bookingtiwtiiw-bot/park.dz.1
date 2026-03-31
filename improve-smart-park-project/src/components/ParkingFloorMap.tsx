import { ParkingSpot } from '@/data/parkingData';

interface Props {
  spots: ParkingSpot[];
  selectedSpot: ParkingSpot | null;
  onSelectSpot: (spot: ParkingSpot) => void;
  highlightSpot?: string;
}

const statusColors: Record<string, { fill: string; stroke: string; label: string }> = {
  available: { fill: '#00e67620', stroke: '#00e676', label: 'متاح' },
  occupied: { fill: '#ef444415', stroke: '#ef4444', label: 'مشغول' },
  reserved: { fill: '#fbbf2415', stroke: '#fbbf24', label: 'محجوز' },
  disabled: { fill: '#6b7a8d10', stroke: '#6b7a8d', label: 'معطل' },
  ev_charging: { fill: '#38bdf815', stroke: '#38bdf8', label: 'شحن' },
};

const ParkingFloorMap = ({ spots, selectedSpot, onSelectSpot, highlightSpot }: Props) => {
  const cols = 8;
  const maxRow = Math.max(...spots.map(s => s.y), 0);
  const cellW = 52;
  const cellH = 38;
  const gap = 4;
  const padding = 16;
  const svgW = cols * (cellW + gap) + padding * 2;
  const svgH = (maxRow + 1) * (cellH + gap) + padding * 2 + 40;

  // Group into sections
  const sections = [...new Set(spots.map(s => s.section))].sort();

  return (
    <div className="w-full overflow-x-auto hide-scroll">
      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="w-full min-w-[400px]"
        style={{ maxHeight: '380px' }}
      >
        {/* Background */}
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1b2a3f" strokeWidth="0.5" opacity="0.3" />
          </pattern>
          <filter id="glow-spot">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <rect width={svgW} height={svgH} fill="#0a0f1a" rx="12" />
        <rect width={svgW} height={svgH} fill="url(#grid)" rx="12" />

        {/* Section labels */}
        {sections.map((sec) => {
          const sectionSpots = spots.filter(s => s.section === sec);
          const minCol = Math.min(...sectionSpots.map(s => s.x));
          const maxCol = Math.max(...sectionSpots.map(s => s.x));
          const cx = padding + ((minCol + maxCol) / 2) * (cellW + gap) + cellW / 2;
          return (
            <text key={sec} x={cx} y={12} textAnchor="middle" fill="#6b7a8d" fontSize="9" fontWeight="600" fontFamily="Cairo">
              القسم {sec}
            </text>
          );
        })}

        {/* Road markings */}
        {Array.from({ length: maxRow + 2 }, (_, i) => {
          const y = padding + 18 + i * (cellH + gap) - gap / 2;
          if (i % 2 === 1) {
            return (
              <g key={`road-${i}`}>
                <rect x={padding - 4} y={y - 1} width={svgW - padding * 2 + 8} height={2} fill="#1b2a3f" opacity="0.5" rx="1" />
                {Array.from({ length: Math.floor((svgW - padding * 2) / 20) }, (_, j) => (
                  <rect key={j} x={padding + j * 20} y={y - 0.5} width={8} height={1} fill="#fbbf24" opacity="0.2" rx="0.5" />
                ))}
              </g>
            );
          }
          return null;
        })}

        {/* Parking spots */}
        {spots.map(spot => {
          const x = padding + spot.x * (cellW + gap);
          const y = padding + 18 + spot.y * (cellH + gap);
          const colors = statusColors[spot.status] || statusColors.available;
          const isSelected = selectedSpot?.id === spot.id;
          const isHighlighted = highlightSpot === spot.id;
          const isClickable = spot.status === 'available';

          return (
            <g
              key={spot.id}
              onClick={() => isClickable && onSelectSpot(spot)}
              style={{ cursor: isClickable ? 'pointer' : 'default' }}
            >
              {/* Spot background */}
              <rect
                x={x} y={y} width={cellW} height={cellH}
                rx="6"
                fill={isSelected || isHighlighted ? colors.stroke + '30' : colors.fill}
                stroke={isSelected || isHighlighted ? colors.stroke : colors.stroke + '60'}
                strokeWidth={isSelected || isHighlighted ? 2 : 1}
                filter={isSelected || isHighlighted ? 'url(#glow-spot)' : undefined}
                className={isClickable ? 'hover:opacity-80 transition-opacity' : ''}
              />

              {/* Spot icon */}
              <text
                x={x + cellW / 2} y={y + cellH / 2 - 3}
                textAnchor="middle" dominantBaseline="middle"
                fontSize="14"
              >
                {spot.status === 'available' ? (spot.isEV ? '⚡' : spot.isHandicap ? '♿' : '🅿️') :
                 spot.status === 'occupied' ? '🚗' :
                 spot.status === 'reserved' ? '📌' :
                 spot.status === 'ev_charging' ? '🔋' : '🚫'}
              </text>

              {/* Spot number */}
              <text
                x={x + cellW / 2} y={y + cellH - 6}
                textAnchor="middle" fontSize="7" fontWeight="600"
                fill={colors.stroke} fontFamily="monospace"
              >
                {spot.number}
              </text>

              {/* Selection ring animation */}
              {(isSelected || isHighlighted) && (
                <rect
                  x={x - 2} y={y - 2} width={cellW + 4} height={cellH + 4}
                  rx="8" fill="none" stroke={colors.stroke} strokeWidth="1"
                  opacity="0.5"
                  className="anim-breath"
                />
              )}
            </g>
          );
        })}

        {/* Legend */}
        <g transform={`translate(${padding}, ${svgH - 22})`}>
          {Object.entries(statusColors).map(([key, val], i) => (
            <g key={key} transform={`translate(${i * 75}, 0)`}>
              <rect x="0" y="0" width="8" height="8" rx="2" fill={val.stroke} opacity="0.8" />
              <text x="12" y="8" fontSize="8" fill="#6b7a8d" fontFamily="Cairo">{val.label}</text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
};

export default ParkingFloorMap;
