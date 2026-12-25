import type { AccessPointId } from '@/data/accessPoints';

interface LocationMapSvgProps {
  readonly selected: AccessPointId;
  readonly onSelect: (id: AccessPointId) => void;
}

/** Spaced so each r=42 hit area stays at least 44px wide on a 375px screen without overlapping. */
const PINS: ReadonlyArray<{ readonly id: AccessPointId; readonly x: number; readonly y: number }> = [
  { id: 'gerai', x: 356, y: 264 },
  { id: 'mobil', x: 325, y: 180 },
  { id: 'bus', x: 434, y: 166 },
];

/** Each road piece lights up for the access points whose route uses it. */
const ROADS: ReadonlyArray<{ readonly d: string; readonly usedBy: readonly AccessPointId[] }> = [
  { d: 'M28 242 C140 232, 226 198, 336 176', usedBy: ['mobil', 'bus'] },
  { d: 'M336 176 C434 156, 514 176, 616 142', usedBy: ['bus'] },
  { d: 'M324 178 C332 214, 344 238, 354 268', usedBy: ['gerai', 'mobil'] },
];

/** Zero-tracker local route map to the Ngunut outlet. */
export function LocationMapSvg({ selected, onSelect }: LocationMapSvgProps) {
  return (
    <svg
      viewBox="0 0 640 360"
      fill="none"
      aria-hidden="true"
      className="h-full w-full"
    >
      {/* Topographic Lawu contour lines */}
      <path
        d="M-20 82 C110 38, 220 112, 360 68 C470 34, 560 72, 660 44"
        stroke="#182E24"
        strokeOpacity="0.16"
        strokeWidth="1.5"
      />
      <path
        d="M-20 132 C140 94, 240 162, 390 120 C500 90, 575 118, 660 96"
        stroke="#182E24"
        strokeOpacity="0.13"
        strokeWidth="1.5"
      />
      <path
        d="M-20 286 C150 250, 285 312, 460 272 C555 250, 610 276, 660 260"
        stroke="#182E24"
        strokeOpacity="0.14"
        strokeWidth="1.5"
      />

      {/* Mount Lawu crest silhouette top-right */}
      <path
        d="M450 118 L518 46 L562 92 L592 62 L640 118 Z"
        fill="#182E24"
        fillOpacity="0.14"
      />
      <text
        x="536"
        y="38"
        fill="#182E24"
        fontSize="11"
        fontWeight="600"
        fontFamily="monospace"
        textAnchor="middle"
      >
        LERENG GUNUNG LAWU
      </text>

      {ROADS.map((road) => (
        <path key={road.d} d={road.d} stroke="#F2ECE1" strokeWidth="18" strokeLinecap="round" />
      ))}
      {ROADS.map((road) => (
        <path
          key={road.d}
          d={road.d}
          strokeWidth="2.5"
          strokeDasharray="6 6"
          strokeLinecap="round"
          data-selected={road.usedBy.includes(selected)}
          className="map-road"
        />
      ))}

      {/* Landmark: Dari Karanganyar / Solo */}
      <rect x="34" y="258" width="166" height="30" rx="3" fill="#FBF8F3" stroke="#17120F" strokeOpacity="0.16" />
      <text x="117" y="277" fill="#17120F" fontSize="11" fontWeight="600" textAnchor="middle">
        ← Arah Solo / Karanganyar
      </text>

      {/* Landmark: Pasar Wisata Tawangmangu */}
      <circle cx="236" cy="202" r="7" fill="#E6A520" stroke="#17120F" strokeWidth="2" />
      <rect x="132" y="148" width="164" height="30" rx="3" fill="#FBF8F3" stroke="#17120F" strokeOpacity="0.16" />
      <text x="214" y="167" fill="#17120F" fontSize="11" fontWeight="600" textAnchor="middle">
        Pasar Wisata Tawangmangu
      </text>

      {/* Landmark: Arah Grojogan Sewu / Sarangan */}
      <rect x="462" y="190" width="164" height="30" rx="3" fill="#FBF8F3" stroke="#17120F" strokeOpacity="0.16" />
      <text x="544" y="209" fill="#17120F" fontSize="11" fontWeight="600" textAnchor="middle">
        Arah Grojogan Sewu →
      </text>

      <rect x="390" y="236" width="214" height="58" rx="4" fill="#182E24" />
      <text x="406" y="255" fill="#E6A520" fontSize="10" fontWeight="700" fontFamily="monospace">
        GERAI RESMI · 07.00–19.00
      </text>
      <text x="406" y="271" fill="#FBF8F3" fontSize="13" fontWeight="700">
        Gethuk Take Tawangmangu
      </text>
      <text x="406" y="285" fill="#C3CBBF" fontSize="10">
        Ngunut RT 04/06, Karanganyar
      </text>

      {PINS.map((pin, index) => (
        <g
          key={pin.id}
          data-pin={pin.id}
          data-selected={pin.id === selected}
          onClick={() => onSelect(pin.id)}
          className="map-pin"
        >
          <circle cx={pin.x} cy={pin.y} r="42" fill="transparent" />
          <circle cx={pin.x} cy={pin.y} r="16" className="map-pulse" />
          <circle cx={pin.x} cy={pin.y} r="16" strokeWidth="2" className="map-dot" />
          <text x={pin.x} y={pin.y + 5} fill="#17120F" fontSize="15" fontWeight="700" textAnchor="middle">
            {index + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
