export function CultureWorldIllustration({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-indigo-700 via-sky-600 to-emerald-600 ${className}`}
      aria-label="Moroccan food, mint tea, music, and zellige tile artwork"
    >
      <svg viewBox="0 0 640 360" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="zelligePattern" x="0" y="0" width="64" height="64" patternUnits="userSpaceOnUse">
            <rect width="64" height="64" fill="none" />
            <polygon points="32,4 40,24 60,32 40,40 32,60 24,40 4,32 24,24" fill="rgba(255,255,255,0.09)" />
            <polygon points="32,16 48,32 32,48 16,32" fill="none" stroke="rgba(253,230,138,0.22)" strokeWidth="2" />
          </pattern>
        </defs>

        {/* Tile background */}
        <rect width="640" height="360" fill="url(#zelligePattern)" />

        {/* Warm sunlit arches */}
        <rect x="0" y="250" width="640" height="110" fill="#1E293B" opacity="0.22" />
        <rect x="0" y="260" width="640" height="100" fill="#0F172A" opacity="0.16" />

        {/* Floating blocky stepping stones */}
        <g>
          <rect x="50" y="262" width="84" height="32" rx="6" fill="#047857" stroke="#0F172A" strokeWidth="4" />
          <rect x="50" y="252" width="84" height="18" rx="6" fill="#34D399" stroke="#0F172A" strokeWidth="4" />

          <rect x="505" y="262" width="84" height="32" rx="6" fill="#B45309" stroke="#0F172A" strokeWidth="4" />
          <rect x="505" y="252" width="84" height="18" rx="6" fill="#FBBF24" stroke="#0F172A" strokeWidth="4" />
        </g>

        {/* Center Tagine Pot (Blocky-cute style) */}
        <g transform="translate(215, 108)">
          <ellipse cx="105" cy="176" rx="108" ry="18" fill="#0F172A" opacity="0.28" />
          {/* Clay plate base */}
          <rect x="18" y="136" width="174" height="36" rx="14" fill="#D97706" stroke="#0F172A" strokeWidth="5" />
          <rect x="30" y="144" width="150" height="10" rx="5" fill="#FBBF24" />
          {/* Cone lid */}
          <path d="M24 136 L94 28 L116 28 L186 136 Z" fill="#DC2626" stroke="#0F172A" strokeWidth="5" strokeLinejoin="round" />
          <rect x="89" y="10" width="32" height="22" rx="6" fill="#F59E0B" stroke="#0F172A" strokeWidth="5" />
          {/* Decorative chevron stripe */}
          <path d="M52 106 L74 90 L96 106 L118 90 L140 106 L158 92" fill="none" stroke="#FDE68A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Steam puffs */}
          <rect x="134" y="8" width="16" height="16" rx="4" fill="#FFFFFF" opacity="0.85" />
          <rect x="158" y="-12" width="14" height="14" rx="4" fill="#FFFFFF" opacity="0.7" />
        </g>

        {/* Mint Teapot (Left) */}
        <g transform="translate(76, 134)">
          <rect x="26" y="42" width="66" height="72" rx="12" fill="#E2E8F0" stroke="#0F172A" strokeWidth="5" />
          <path d="M26 52 L59 18 L92 52 Z" fill="#CBD5E1" stroke="#0F172A" strokeWidth="5" strokeLinejoin="round" />
          <circle cx="59" cy="14" r="9" fill="#F59E0B" stroke="#0F172A" strokeWidth="4" />
          <path d="M92 66 Q126 60 118 36" fill="none" stroke="#E2E8F0" strokeWidth="10" strokeLinecap="round" />
          <path d="M92 66 Q126 60 118 36" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          <path d="M26 56 Q2 56 2 84 Q2 104 26 100" fill="none" stroke="#0F172A" strokeWidth="8" strokeLinecap="round" />
          <rect x="40" y="64" width="38" height="24" rx="4" fill="#10B981" stroke="#0F172A" strokeWidth="3" />
          {/* Mint sprig */}
          <circle cx="122" cy="112" r="16" fill="#059669" stroke="#0F172A" strokeWidth="4" />
          <rect x="114" y="102" width="16" height="20" rx="4" fill="#34D399" />
        </g>

        {/* Darbouka Drum + Football (Right) */}
        <g transform="translate(446, 132)">
          <path d="M24 22 L106 22 L88 68 L96 122 L34 122 L42 68 Z" fill="#0284C7" stroke="#0F172A" strokeWidth="5" strokeLinejoin="round" />
          <rect x="18" y="14" width="94" height="16" rx="6" fill="#FDE68A" stroke="#0F172A" strokeWidth="5" />
          <line x1="38" y1="68" x2="92" y2="68" stroke="#FDE68A" strokeWidth="5" />
          <polygon points="65,80 71,94 84,94 74,104 78,116 65,108 52,116 56,104 46,94 59,94" fill="#FBBF24" />
          {/* Little floating music notes */}
          <circle cx="118" cy="12" r="8" fill="#FDE68A" stroke="#0F172A" strokeWidth="3" />
          <rect x="122" y="-14" width="6" height="26" fill="#FDE68A" stroke="#0F172A" strokeWidth="2.5" />
        </g>

        {/* Floating golden blocky coins */}
        <rect x="150" y="54" width="32" height="32" rx="8" fill="#FBBF24" stroke="#0F172A" strokeWidth="4" transform="rotate(-10 166 70)" />
        <rect x="466" y="42" width="28" height="28" rx="7" fill="#34D399" stroke="#0F172A" strokeWidth="4" transform="rotate(12 480 56)" />
        <rect x="312" y="34" width="24" height="24" rx="6" fill="#FDE68A" stroke="#0F172A" strokeWidth="3.5" transform="rotate(8 324 46)" />
      </svg>
    </div>
  );
}
