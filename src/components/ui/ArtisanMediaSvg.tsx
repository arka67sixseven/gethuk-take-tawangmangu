import type { MediaMotif, MediaPalette } from '@/data/media';

interface MotifProps {
  readonly motif: MediaMotif;
  readonly palette: MediaPalette;
}

export function ArtisanMediaMotifSvg({ motif, palette }: MotifProps) {
  const isDark = palette === 'espresso';
  const strokeMain = isDark ? '#FAF6F0' : '#231812';
  const accentAmber = '#D95D16';
  const accentGold = '#E6A520';
  const accentLawu = '#264D36';
  const softFill = isDark ? 'rgba(250, 246, 240, 0.1)' : 'rgba(35, 24, 18, 0.06)';
  const subtleStroke = isDark ? 'rgba(250, 246, 240, 0.22)' : 'rgba(35, 24, 18, 0.16)';

  if (motif === 'map') {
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
          stroke={accentLawu}
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />
        <path
          d="M-20 132 C140 94, 240 162, 390 120 C500 90, 575 118, 660 96"
          stroke={accentLawu}
          strokeOpacity="0.13"
          strokeWidth="1.5"
        />
        <path
          d="M-20 286 C150 250, 285 312, 460 272 C555 250, 610 276, 660 260"
          stroke={accentLawu}
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />

        {/* Mount Lawu crest silhouette top-right */}
        <path
          d="M450 118 L518 46 L562 92 L592 62 L640 118 Z"
          fill={accentLawu}
          fillOpacity="0.14"
        />
        <text
          x="536"
          y="38"
          fill={accentLawu}
          fontSize="11"
          fontWeight="600"
          fontFamily="monospace"
          textAnchor="middle"
        >
          LERENG GUNUNG LAWU
        </text>

        {/* Main road Jl. Raya Lawu */}
        <path
          d="M28 242 C140 232, 226 198, 336 176 C434 156, 514 176, 616 142"
          stroke="#FFFDF9"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          d="M28 242 C140 232, 226 198, 336 176 C434 156, 514 176, 616 142"
          stroke={accentLawu}
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />

        {/* Branch road into Ngunut RT 04/06 */}
        <path
          d="M324 178 C332 214, 344 238, 354 268"
          stroke="#FFFDF9"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M324 178 C332 214, 344 238, 354 268"
          stroke={accentAmber}
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />

        {/* Landmark: Dari Karanganyar / Solo */}
        <rect x="34" y="258" width="166" height="30" rx="8" fill="#FFFDF9" stroke={subtleStroke} />
        <text x="117" y="277" fill="#231812" fontSize="11" fontWeight="600" textAnchor="middle">
          ← Arah Solo / Karanganyar
        </text>

        {/* Landmark: Pasar Wisata Tawangmangu */}
        <circle cx="236" cy="202" r="7" fill={accentGold} stroke="#231812" strokeWidth="2" />
        <rect x="132" y="148" width="164" height="30" rx="8" fill="#FFFDF9" stroke={subtleStroke} />
        <text x="214" y="167" fill="#231812" fontSize="11" fontWeight="600" textAnchor="middle">
          Pasar Wisata Tawangmangu
        </text>

        {/* Landmark: Arah Grojogan Sewu / Sarangan */}
        <rect x="444" y="180" width="164" height="30" rx="8" fill="#FFFDF9" stroke={subtleStroke} />
        <text x="526" y="199" fill="#231812" fontSize="11" fontWeight="600" textAnchor="middle">
          Arah Grojogan Sewu →
        </text>

        {/* Primary Pin: Gerai Gethuk Take Tawangmangu */}
        <circle cx="354" cy="250" r="30" fill={accentAmber} fillOpacity="0.16" />
        <circle cx="354" cy="250" r="16" fill={accentAmber} />
        <circle cx="354" cy="250" r="6" fill="#FFFDF9" />

        <rect x="382" y="228" width="214" height="58" rx="12" fill="#231812" />
        <text x="398" y="250" fill="#E6A520" fontSize="10" fontWeight="700" fontFamily="monospace">
          GERAI RESMI · 07.00–19.00
        </text>
        <text x="398" y="268" fill="#FAF6F0" fontSize="13" fontWeight="700">
          Gethuk Take Tawangmangu
        </text>
        <text x="398" y="281" fill="#D7C8BA" fontSize="10">
          Ngunut RT 04/06, Karanganyar
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 300" fill="none" aria-hidden="true" className="h-full w-full">
      {/* Subtle geometric kawung-inspired corner halo */}
      <circle cx="340" cy="54" r="72" stroke={subtleStroke} strokeWidth="1" />
      <circle cx="340" cy="54" r="46" stroke={subtleStroke} strokeWidth="1" strokeDasharray="3 5" />
      <path
        d="M28 242 C110 218, 224 224, 372 246"
        stroke={subtleStroke}
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {motif === 'platter' && (
        <g>
          {/* Rising warm kitchen steam */}
          <path d="M168 102 C164 88, 174 82, 170 68" stroke={accentAmber} strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.7" />
          <path d="M200 94 C196 78, 206 72, 202 56" stroke={accentAmber} strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.85" />
          <path d="M232 102 C228 88, 238 82, 234 68" stroke={accentAmber} strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.7" />
          {/* Artisanal bamboo platter */}
          <ellipse cx="200" cy="198" rx="116" ry="30" fill={softFill} stroke={strokeMain} strokeWidth="1.75" />
          <ellipse cx="200" cy="192" rx="94" ry="20" stroke={subtleStroke} strokeWidth="1.25" />
          {/* Hand-cut Gethuk stack */}
          <rect x="130" y="148" width="54" height="36" rx="8" fill={accentGold} stroke={strokeMain} strokeWidth="1.75" />
          <rect x="176" y="132" width="56" height="44" rx="8" fill={accentAmber} stroke={strokeMain} strokeWidth="1.75" />
          <rect x="220" y="150" width="50" height="34" rx="8" fill="#FAF6F0" stroke={strokeMain} strokeWidth="1.75" />
          {/* Leaf garnish */}
          <path d="M242 136 C256 120, 276 122, 278 136 C264 146, 248 144, 242 136 Z" fill={accentLawu} />
        </g>
      )}

      {motif === 'crispy' && (
        <g>
          <ellipse cx="200" cy="202" rx="106" ry="26" fill={softFill} stroke={strokeMain} strokeWidth="1.75" />
          {/* Golden crispy pieces with melt drip */}
          <rect x="128" y="138" width="66" height="50" rx="12" fill={accentGold} stroke={strokeMain} strokeWidth="1.8" />
          <path d="M142 154 L154 154 M164 166 L178 166 M146 174 L156 174" stroke={strokeMain} strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.55" />
          <rect x="198" y="124" width="74" height="62" rx="12" fill={accentAmber} stroke={strokeMain} strokeWidth="1.8" />
          {/* Melted center */}
          <path d="M218 144 C228 136, 244 138, 250 150 C254 158, 246 170, 236 168 C228 166, 224 176, 218 172 C212 168, 212 150, 218 144 Z" fill="#FAF6F0" fillOpacity="0.92" />
          {/* Crunch accent lines */}
          <path d="M108 124 L118 132 M114 106 L124 118 M288 112 L278 122 M296 130 L284 134" stroke={accentGold} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {motif === 'frozen' && (
        <g>
          {/* Vacuum pouch silhouette */}
          <rect x="126" y="88" width="148" height="128" rx="14" fill={softFill} stroke={strokeMain} strokeWidth="1.8" />
          <path d="M126 112 H274" stroke={strokeMain} strokeWidth="1.5" strokeDasharray="4 4" />
          {/* Inner gethuk neat rows */}
          <rect x="148" y="128" width="44" height="28" rx="6" fill={accentGold} stroke={strokeMain} strokeWidth="1.5" />
          <rect x="208" y="128" width="44" height="28" rx="6" fill={accentAmber} stroke={strokeMain} strokeWidth="1.5" />
          <rect x="148" y="166" width="44" height="28" rx="6" fill={accentAmber} stroke={strokeMain} strokeWidth="1.5" />
          <rect x="208" y="166" width="44" height="28" rx="6" fill={accentGold} stroke={strokeMain} strokeWidth="1.5" />
          {/* Crisp chill star emblem */}
          <circle cx="272" cy="96" r="20" fill={accentLawu} />
          <path d="M272 85 V107 M261 96 H283 M264 88 L280 104 M280 88 L264 104" stroke="#FAF6F0" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {motif === 'snack' && (
        <g>
          <ellipse cx="200" cy="202" rx="108" ry="26" fill={softFill} stroke={strokeMain} strokeWidth="1.75" />
          <circle cx="152" cy="166" r="28" fill={accentGold} stroke={strokeMain} strokeWidth="1.75" />
          <circle cx="204" cy="154" r="32" fill={accentAmber} stroke={strokeMain} strokeWidth="1.75" />
          <circle cx="252" cy="168" r="26" fill="#FAF6F0" stroke={strokeMain} strokeWidth="1.75" />
          <path d="M192 146 C200 138, 214 140, 218 152" stroke="#FAF6F0" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M138 118 C156 104, 174 114, 176 124" stroke={accentLawu} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {motif === 'harvest' && (
        <g>
          {/* Mount Lawu twin ridges */}
          <path d="M74 206 L166 102 L226 164 L274 118 L334 206 Z" fill={accentLawu} fillOpacity="0.22" stroke={accentLawu} strokeWidth="1.8" />
          <circle cx="294" cy="86" r="18" fill={accentGold} />
          {/* Cassava leaves foreground */}
          <path d="M148 212 C148 176, 178 160, 200 160 C222 160, 252 176, 252 212" stroke={accentLawu} strokeWidth="2" />
          <path d="M200 212 V146" stroke={accentLawu} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M200 162 L172 142 M200 162 L228 142 M200 182 L166 172 M200 182 L234 172" stroke={accentLawu} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {motif === 'steaming' && (
        <g>
          {/* Firewood embers */}
          <path d="M150 212 L250 196 M150 196 L250 212" stroke={strokeMain} strokeWidth="4" strokeLinecap="round" />
          <path d="M188 194 C188 180, 200 172, 200 162 C206 172, 214 180, 212 194 Z" fill={accentAmber} />
          {/* Traditional dandang pot */}
          <path d="M148 134 H252 L240 184 H160 L148 134 Z" fill={softFill} stroke={strokeMain} strokeWidth="2" />
          <path d="M140 134 C156 112, 244 112, 260 134 Z" fill={accentGold} stroke={strokeMain} strokeWidth="1.8" />
          {/* Steam trails */}
          <path d="M180 100 C176 84, 186 78, 182 64" stroke={accentAmber} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M202 96 C198 80, 208 72, 204 56" stroke={accentAmber} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M224 100 C220 84, 230 78, 226 64" stroke={accentAmber} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {motif === 'pounding' && (
        <g>
          {/* Traditional mortar (lumpang) & pestle (alu) */}
          <path d="M142 150 H258 L242 208 H158 L142 150 Z" fill={accentAmber} fillOpacity="0.22" stroke={strokeMain} strokeWidth="2" />
          <ellipse cx="200" cy="150" rx="58" ry="14" fill={accentGold} stroke={strokeMain} strokeWidth="1.8" />
          <path d="M214 78 L194 152" stroke={strokeMain} strokeWidth="10" strokeLinecap="round" />
          <path d="M214 78 L194 152" stroke={accentAmber} strokeWidth="4" strokeLinecap="round" />
          {/* Rhythm rings */}
          <path d="M120 138 C116 146, 116 154, 120 162 M280 138 C284 146, 284 154, 280 162" stroke={accentAmber} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {motif === 'founders' && (
        <g>
          {/* Warm heritage arch */}
          <path d="M118 214 V134 C118 90, 154 68, 200 68 C246 68, 282 90, 282 134 V214 Z" fill={softFill} stroke={accentGold} strokeWidth="1.75" />
          <path d="M136 214 V138 C136 102, 164 84, 200 84 C236 84, 264 102, 264 138 V214" stroke={subtleStroke} strokeWidth="1.25" />
          {/* Mountain & sun emblem inside arch */}
          <path d="M148 196 L186 148 L210 174 L230 154 L256 196 Z" fill={accentLawu} />
          <circle cx="222" cy="126" r="14" fill={accentGold} />
          <text x="200" y="114" fill="#FAF6F0" fontSize="11" fontWeight="700" fontFamily="monospace" textAnchor="middle">
            EST. 2016
          </text>
        </g>
      )}

      {motif === 'box' && (
        <g>
          {/* Retail orange-gold souvenir box */}
          <path d="M112 130 L200 94 L288 130 L200 166 Z" fill={accentGold} stroke={strokeMain} strokeWidth="1.8" />
          <path d="M112 130 V192 L200 224 V166 Z" fill={accentAmber} stroke={strokeMain} strokeWidth="1.8" />
          <path d="M288 130 V192 L200 224 V166 Z" fill="#B5480B" stroke={strokeMain} strokeWidth="1.8" />
          {/* Hygiene seal band */}
          <path d="M156 112 L244 148 V208 L224 215 V156 L136 120 Z" fill="#FAF6F0" fillOpacity="0.88" />
          {/* BPOM / P-IRT stamp */}
          <circle cx="288" cy="108" r="24" fill={accentLawu} />
          <path d="M278 108 L285 115 L299 101" stroke="#FAF6F0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {motif === 'edu-field' && (
        <g>
          <path d="M76 206 C132 170, 268 170, 324 206" fill={accentLawu} fillOpacity="0.2" stroke={accentLawu} strokeWidth="2" />
          <circle cx="154" cy="128" r="16" fill={accentGold} stroke={strokeMain} strokeWidth="1.75" />
          <path d="M132 184 C132 162, 144 152, 154 152 C164 152, 176 162, 176 184" fill={accentAmber} stroke={strokeMain} strokeWidth="1.75" />
          {/* Sprout plant */}
          <path d="M244 196 V136" stroke={accentLawu} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M244 156 C224 148, 218 130, 232 126 C244 124, 246 142, 244 156 Z" fill={accentLawu} />
          <path d="M244 166 C264 158, 272 142, 258 136 C246 132, 244 150, 244 166 Z" fill={accentLawu} fillOpacity="0.78" />
        </g>
      )}

      {motif === 'edu-kitchen' && (
        <g>
          {/* Workshop table */}
          <rect x="108" y="168" width="184" height="16" rx="6" fill={accentAmber} stroke={strokeMain} strokeWidth="1.75" />
          <path d="M126 184 V212 M274 184 V212" stroke={strokeMain} strokeWidth="2.5" strokeLinecap="round" />
          {/* Bowls & shaping tools */}
          <path d="M144 168 C144 144, 184 144, 184 168 Z" fill={accentGold} stroke={strokeMain} strokeWidth="1.75" />
          <path d="M214 168 C214 140, 260 140, 260 168 Z" fill="#FAF6F0" stroke={strokeMain} strokeWidth="1.75" />
          <circle cx="164" cy="112" r="14" fill={softFill} stroke={strokeMain} strokeWidth="1.75" />
          <circle cx="236" cy="112" r="14" fill={softFill} stroke={strokeMain} strokeWidth="1.75" />
        </g>
      )}

      {motif === 'edu-group' && (
        <g>
          <path d="M84 206 H316" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
          <circle cx="144" cy="126" r="15" fill={accentGold} stroke={strokeMain} strokeWidth="1.75" />
          <path d="M122 204 V168 C122 154, 132 146, 144 146 C156 146, 166 154, 166 168 V204" fill={accentLawu} stroke={strokeMain} strokeWidth="1.75" />
          <circle cx="200" cy="116" r="17" fill={accentAmber} stroke={strokeMain} strokeWidth="1.75" />
          <path d="M174 204 V162 C174 146, 186 138, 200 138 C214 138, 226 146, 226 162 V204" fill={accentGold} stroke={strokeMain} strokeWidth="1.75" />
          <circle cx="256" cy="126" r="15" fill="#FAF6F0" stroke={strokeMain} strokeWidth="1.75" />
          <path d="M234 204 V168 C234 154, 244 146, 256 146 C268 146, 278 154, 278 168 V204" fill={accentAmber} stroke={strokeMain} strokeWidth="1.75" />
        </g>
      )}
    </svg>
  );
}
