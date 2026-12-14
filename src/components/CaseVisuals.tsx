import React from 'react';

export const HeroVisual: React.FC = () => {
  return (
    <div className="relative w-full h-full min-h-[340px] lg:min-h-[420px] rounded-xl overflow-hidden bg-[#0C2340] border border-[#1D4576]/40 flex items-center justify-center p-6">
      <svg
        viewBox="0 0 640 460"
        className="w-full h-full max-h-[400px]"
        role="img"
        aria-label="Global startup corridor flight paths connecting San Francisco, London, Dubai, Singapore, and Tokyo"
      >
        <defs>
          <linearGradient id="meridianBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#08182D" />
            <stop offset="100%" stopColor="#133258" />
          </linearGradient>
          <linearGradient id="goldArc" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#E09F1F" stopOpacity="0.25" />
            <stop offset="50%" stopColor="#F0B63D" stopOpacity="1" />
            <stop offset="100%" stopColor="#E09F1F" stopOpacity="0.35" />
          </linearGradient>
          <pattern id="subtleGrid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1D4576" strokeWidth="0.6" strokeOpacity="0.45" />
          </pattern>
        </defs>

        <rect width="640" height="460" rx="12" fill="url(#meridianBg)" />
        <rect width="640" height="460" rx="12" fill="url(#subtleGrid)" />

        {/* Architectural meridian rings */}
        <circle cx="320" cy="230" r="195" fill="none" stroke="#1D4576" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="320" cy="230" r="135" fill="none" stroke="#1D4576" strokeWidth="1" strokeOpacity="0.7" />
        <ellipse cx="320" cy="230" rx="195" ry="74" fill="none" stroke="#1D4576" strokeWidth="0.9" strokeOpacity="0.55" />

        {/* Continents abstract geometric silhouette */}
        <path
          d="M78,155 L142,140 L176,170 L165,222 L120,248 L88,215 Z"
          fill="#1D4576"
          fillOpacity="0.35"
          stroke="#2A5B95"
          strokeWidth="0.8"
        />
        <path
          d="M250,115 L335,105 L368,148 L350,205 L288,215 L258,175 Z"
          fill="#1D4576"
          fillOpacity="0.35"
          stroke="#2A5B95"
          strokeWidth="0.8"
        />
        <path
          d="M352,202 L420,192 L455,232 L428,288 L378,274 Z"
          fill="#1D4576"
          fillOpacity="0.35"
          stroke="#2A5B95"
          strokeWidth="0.8"
        />
        <path
          d="M446,145 L555,136 L584,185 L546,272 L478,292 L452,226 Z"
          fill="#1D4576"
          fillOpacity="0.35"
          stroke="#2A5B95"
          strokeWidth="0.8"
        />

        {/* Great-circle flight arcs */}
        <path
          d="M118,186 Q205,96 294,148"
          fill="none"
          stroke="url(#goldArc)"
          strokeWidth="2.4"
        />
        <path
          d="M294,148 Q352,160 392,226"
          fill="none"
          stroke="url(#goldArc)"
          strokeWidth="2.4"
        />
        <path
          d="M392,226 Q442,205 486,258"
          fill="none"
          stroke="url(#goldArc)"
          strokeWidth="2.4"
        />
        <path
          d="M486,258 Q530,210 548,166"
          fill="none"
          stroke="url(#goldArc)"
          strokeWidth="2.4"
        />
        <path
          d="M162,175 Q335,60 486,258"
          fill="none"
          stroke="#64748B"
          strokeWidth="1.2"
          strokeDasharray="5 5"
          strokeOpacity="0.65"
        />

        {/* Hub Nodes */}
        {[
          { x: 118, y: 186, code: 'SFO', label: 'San Francisco' },
          { x: 162, y: 175, code: 'NYC', label: 'New York' },
          { x: 294, y: 148, code: 'LHR', label: 'London' },
          { x: 392, y: 226, code: 'DXB', label: 'Dubai' },
          { x: 486, y: 258, code: 'SIN', label: 'Singapore' },
          { x: 548, y: 166, code: 'NRT', label: 'Tokyo' },
        ].map((hub) => (
          <g key={hub.code} transform={`translate(${hub.x}, ${hub.y})`}>
            <circle r="11" fill="#E09F1F" fillOpacity="0.18" />
            <circle r="4.5" fill="#E09F1F" stroke="#08182D" strokeWidth="1.5" />
            <rect
              x="-20"
              y="10"
              width="40"
              height="18"
              rx="4"
              fill="#08182D"
              stroke="#2A5B95"
              strokeWidth="0.9"
            />
            <text
              x="0"
              y="22.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="9.5"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              {hub.code}
            </text>
          </g>
        ))}

        {/* Flight Plane Marker on SFO -> LHR Arc */}
        <g transform="translate(208, 122) rotate(12)">
          <polygon points="0,-7 14,0 0,7 3,0" fill="#F0B63D" />
        </g>

        {/* Bottom Architectural Schedule Summary Bar inside SVG */}
        <g transform="translate(28, 366)">
          <rect width="584" height="66" rx="8" fill="#08182D" fillOpacity="0.92" stroke="#234A78" strokeWidth="1" />
          <text x="20" y="26" fill="#94A3B8" fontSize="10.5" fontFamily="DM Sans, sans-serif">
            Active Corridor
          </text>
          <text x="20" y="46" fill="#FFFFFF" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            SFO → LHR · BA-284
          </text>

          <line x1="214" y1="14" x2="214" y2="52" stroke="#1D4576" strokeWidth="1" />
          <text x="234" y="26" fill="#94A3B8" fontSize="10.5" fontFamily="DM Sans, sans-serif">
            Current Availability
          </text>
          <text x="234" y="46" fill="#F0B63D" fontSize="14" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            Direct · Seats Open
          </text>

          <line x1="418" y1="14" x2="418" y2="52" stroke="#1D4576" strokeWidth="1" />
          <text x="438" y="26" fill="#94A3B8" fontSize="10.5" fontFamily="DM Sans, sans-serif">
            Next Flight Standby
          </text>
          <text x="438" y="46" fill="#FFFFFF" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            VS-020 · +4h 35m
          </text>
        </g>
      </svg>
    </div>
  );
};

export const AboutOperationsVisual: React.FC = () => {
  return (
    <div className="w-full h-full min-h-[300px] rounded-xl overflow-hidden bg-[#0C2340] border border-slate-200 p-6 flex items-center justify-center">
      <svg
        viewBox="0 0 540 360"
        className="w-full h-full"
        role="img"
        aria-label="Global startup operations and synchronized hub workflow diagram"
      >
        <defs>
          <linearGradient id="panelGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#133258" />
            <stop offset="100%" stopColor="#08182D" />
          </linearGradient>
        </defs>
        <rect width="540" height="360" rx="10" fill="url(#panelGrad)" />

        {/* Top executive boardroom frame */}
        <rect x="24" y="24" width="492" height="190" rx="8" fill="#08182D" stroke="#234A78" strokeWidth="1" />
        <text x="44" y="54" fill="#E09F1F" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
          Global Operations Command
        </text>
        <text x="44" y="76" fill="#FFFFFF" fontSize="16" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
          Multi-Continent Launch & Dispatch Topology
        </text>

        {/* Chart bars showing hub operational output */}
        {[
          { x: 44, h: 72, label: 'SFO' },
          { x: 102, h: 92, label: 'NYC' },
          { x: 160, h: 86, label: 'LHR' },
          { x: 218, h: 64, label: 'FRA' },
          { x: 276, h: 80, label: 'DXB' },
          { x: 334, h: 96, label: 'BLR' },
          { x: 392, h: 88, label: 'SIN' },
          { x: 450, h: 74, label: 'NRT' },
        ].map((bar, idx) => (
          <g key={bar.label}>
            <rect
              x={bar.x}
              y={184 - bar.h}
              width="34"
              height={bar.h}
              rx="4"
              fill={idx % 2 === 0 ? '#1D4576' : '#E09F1F'}
              fillOpacity={idx % 2 === 0 ? '0.9' : '0.88'}
            />
            <text
              x={bar.x + 17}
              y="200"
              textAnchor="middle"
              fill="#94A3B8"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {bar.label}
            </text>
          </g>
        ))}

        {/* Bottom 3 synchronized function blocks */}
        {[
          { x: 24, title: 'Entity Setup', metric: '21 Days' },
          { x: 194, title: 'Hub Sync', metric: '24/7 R&D' },
          { x: 364, title: 'Flight Desk', metric: 'Next-Flight' },
        ].map((card) => (
          <g key={card.title} transform={`translate(${card.x}, 234)`}>
            <rect width="152" height="100" rx="8" fill="#0F2C4F" stroke="#234A78" strokeWidth="1" />
            <text x="16" y="34" fill="#94A3B8" fontSize="11.5" fontFamily="DM Sans, sans-serif">
              {card.title}
            </text>
            <text x="16" y="68" fill="#FFFFFF" fontSize="19" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              {card.metric}
            </text>
            <rect x="16" y="82" width="44" height="3" rx="1.5" fill="#E09F1F" />
          </g>
        ))}
      </svg>
    </div>
  );
};

export const CaseStudyHeaderVisual: React.FC<{ theme: 'supply' | 'fintech' | 'mobility' }> = ({ theme }) => {
  return (
    <svg
      viewBox="0 0 360 150"
      className="w-full h-36 object-cover bg-[#0C2340]"
      role="img"
      aria-label={`${theme} operations illustration`}
    >
      <rect width="360" height="150" fill="#0C2340" />
      <path d="M0,120 Q120,75 240,105 T360,80 L360,150 L0,150 Z" fill="#133258" />
      {theme === 'supply' && (
        <>
          <rect x="34" y="42" width="68" height="46" rx="4" fill="#1D4576" stroke="#E09F1F" strokeWidth="1.2" />
          <rect x="122" y="32" width="84" height="56" rx="4" fill="#08182D" stroke="#2A5B95" strokeWidth="1.2" />
          <rect x="226" y="48" width="96" height="40" rx="4" fill="#1D4576" stroke="#2A5B95" strokeWidth="1.2" />
          <path d="M102,65 L122,65 M206,65 L226,65" stroke="#E09F1F" strokeWidth="2" />
          <circle cx="164" cy="60" r="10" fill="#E09F1F" fillOpacity="0.25" stroke="#E09F1F" strokeWidth="1.5" />
        </>
      )}
      {theme === 'fintech' && (
        <>
          <polyline
            points="36,105 95,88 150,94 210,58 270,64 324,34"
            fill="none"
            stroke="#E09F1F"
            strokeWidth="3"
          />
          {[
            [36, 105],
            [95, 88],
            [150, 94],
            [210, 58],
            [270, 64],
            [324, 34],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="4.5" fill="#FFFFFF" stroke="#0C2340" strokeWidth="1.5" />
          ))}
        </>
      )}
      {theme === 'mobility' && (
        <>
          <path d="M36,102 Q180,26 324,96" fill="none" stroke="#E09F1F" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="36" cy="102" r="6" fill="#FFFFFF" />
          <circle cx="180" cy="64" r="7" fill="#E09F1F" />
          <circle cx="324" cy="96" r="6" fill="#FFFFFF" />
          <polygon points="180,50 194,64 180,60 166,64" fill="#F0B63D" />
        </>
      )}
    </svg>
  );
};
