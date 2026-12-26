import { AvatarConfig } from '../types/game';

interface BlockAvatarProps {
  avatar: AvatarConfig;
  size?: number;
  state?: 'idle' | 'hop' | 'wobble' | 'static';
  className?: string;
}

export function BlockAvatar({
  avatar,
  size = 76,
  state = 'static',
  className = '',
}: BlockAvatarProps) {
  const animClass =
    state === 'hop'
      ? 'animate-avatar-hop'
      : state === 'wobble'
        ? 'animate-avatar-wobble'
        : state === 'idle'
          ? 'animate-avatar-idle'
          : '';

  const hairStyle = avatar.hairStyle ?? 'none';
  const bottomStyle = avatar.bottomStyle ?? 'pants';

  return (
    <div
      className={`inline-flex items-center justify-center select-none ${animClass} ${className}`}
      style={{ width: size, height: size * 1.15 }}
    >
      <svg
        viewBox="0 0 100 116"
        className="w-full h-full drop-shadow-[0_6px_0_rgba(15,23,42,0.18)]"
        aria-label={`${avatar.name} blocky character`}
        role="img"
      >
        {/* Back Hair Layer (long flowing hair behind head & shoulders!) */}
        {hairStyle === 'long_blonde_stripes' && (
          <g>
            {/* Base dark black/brown long blocky hair silhouette */}
            <path
              d="M16 26 Q16 8 50 8 Q84 8 84 26 L88 76 Q88 83 80 83 L20 83 Q12 83 12 76 Z"
              fill="#1E1410"
              stroke="#0F172A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Rich chocolate brown side layers */}
            <rect x="17" y="34" width="11" height="44" rx="4" fill="#5C3A21" />
            <rect x="72" y="34" width="11" height="44" rx="4" fill="#5C3A21" />
            {/* Vibrant golden blonde stripes cascading down both sides */}
            <path d="M21 28 L19 79" stroke="#F6C445" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M26 36 L25 78" stroke="#FDE68A" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M79 28 L81 79" stroke="#F6C445" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M74 36 L75 78" stroke="#FDE68A" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        )}

        {hairStyle === 'bob' && (
          <g>
            <path
              d="M18 26 Q18 9 50 9 Q82 9 82 26 L84 58 Q84 63 77 63 L23 63 Q16 63 16 58 Z"
              fill="#3B2314"
              stroke="#0F172A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Legs / Skirt */}
        {bottomStyle === 'skirt' ? (
          <g>
            {/* Skin legs under skirt */}
            <rect x="31" y="92" width="14" height="15" rx="3" fill={avatar.skinColor} stroke="#0F172A" strokeWidth="2.6" />
            <rect x="55" y="92" width="14" height="15" rx="3" fill={avatar.skinColor} stroke="#0F172A" strokeWidth="2.6" />
            {/* Cute shoes */}
            <rect x="28" y="102" width="19" height="9" rx="3" fill="#0F172A" />
            <rect x="53" y="102" width="19" height="9" rx="3" fill="#0F172A" />
            {/* Flared blocky pleated skirt */}
            <path
              d="M25 74 H75 L84 96 Q84 99 80 99 H20 Q16 99 16 96 Z"
              fill={avatar.pantsColor}
              stroke="#0F172A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Waistband */}
            <rect x="25" y="73" width="50" height="5" rx="1.5" fill="#0F172A" opacity="0.22" />
            {/* Subtle pleat lines */}
            <line x1="38" y1="77" x2="34" y2="98" stroke="#0F172A" strokeWidth="2" opacity="0.28" />
            <line x1="50" y1="77" x2="50" y2="98" stroke="#0F172A" strokeWidth="2" opacity="0.28" />
            <line x1="62" y1="77" x2="66" y2="98" stroke="#0F172A" strokeWidth="2" opacity="0.28" />
          </g>
        ) : (
          <g>
            {/* Legs */}
            <rect x="28" y="84" width="19" height="24" rx="4" fill={avatar.pantsColor} stroke="#0F172A" strokeWidth="3" />
            <rect x="53" y="84" width="19" height="24" rx="4" fill={avatar.pantsColor} stroke="#0F172A" strokeWidth="3" />
            {/* Shoes */}
            <rect x="26" y="102" width="23" height="9" rx="3" fill="#0F172A" />
            <rect x="51" y="102" width="23" height="9" rx="3" fill="#0F172A" />
          </g>
        )}

        {/* Arms */}
        <rect x="11" y="54" width="14" height="26" rx="5" fill={avatar.outfitColor} stroke="#0F172A" strokeWidth="3" />
        <rect x="11" y="73" width="14" height="10" rx="4" fill={avatar.skinColor} stroke="#0F172A" strokeWidth="3" />
        <rect x="75" y="54" width="14" height="26" rx="5" fill={avatar.outfitColor} stroke="#0F172A" strokeWidth="3" />
        <rect x="75" y="73" width="14" height="10" rx="4" fill={avatar.skinColor} stroke="#0F172A" strokeWidth="3" />

        {/* Torso (Top) */}
        <rect
          x="25"
          y="52"
          width="50"
          height={bottomStyle === 'skirt' ? 24 : 35}
          rx="6"
          fill={avatar.outfitColor}
          stroke="#0F172A"
          strokeWidth="3"
        />
        {/* Decorative neckline trim */}
        <path d="M44 52 L50 61 L56 52" fill="none" stroke="#FDE68A" strokeWidth="2.8" strokeLinejoin="round" />
        {/* Small star / sparkle emblem on chest */}
        <circle cx="50" cy={bottomStyle === 'skirt' ? 67 : 72} r="4" fill="#FDE68A" opacity="0.92" />
        <circle cx="50" cy={bottomStyle === 'skirt' ? 67 : 72} r="1.8" fill={avatar.outfitColor} />

        {/* Head (classic cheerful cube!) */}
        <rect x="26" y="16" width="48" height="38" rx="9" fill={avatar.skinColor} stroke="#0F172A" strokeWidth="3" />

        {/* Front Hair Bangs & Blonde Stripes */}
        {hairStyle === 'long_blonde_stripes' && (
          <g>
            {/* Top black crown & sweeping brown bangs */}
            <path
              d="M24 26 Q24 10 50 10 Q76 10 76 26 L73 29 Q64 20 50 22 Q36 20 27 29 Z"
              fill="#1E1410"
              stroke="#0F172A"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Warm chocolate brown highlight patch */}
            <path
              d="M32 16 Q50 11 66 17 L64 22 Q50 17 34 22 Z"
              fill="#6B4226"
            />
            {/* Blonde stripes right through the front bangs! */}
            <path d="M34 14 L30 28" stroke="#F6C445" strokeWidth="3.8" strokeLinecap="round" />
            <path d="M43 12 L40 22" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" />
            <path d="M62 13 L65 26" stroke="#F6C445" strokeWidth="3.8" strokeLinecap="round" />
            <path d="M68 17 L71 29" stroke="#FDE68A" strokeWidth="2.8" strokeLinecap="round" />
            {/* Side hair framing cheeks */}
            <path d="M25 25 L23 48" stroke="#1E1410" strokeWidth="6" strokeLinecap="round" />
            <path d="M24 26 L22.5 47" stroke="#F6C445" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M75 25 L77 48" stroke="#1E1410" strokeWidth="6" strokeLinecap="round" />
            <path d="M76 26 L77.5 47" stroke="#F6C445" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}

        {hairStyle === 'bob' && (
          <path
            d="M24 25 Q24 11 50 11 Q76 11 76 25 L73 27 Q62 19 50 21 Q38 19 27 27 Z"
            fill="#3B2314"
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        )}

        {hairStyle === 'short' && (
          <path
            d="M25 25 Q25 10 50 10 Q75 10 75 25 L72 22 Q58 17 50 19 Q40 16 28 22 Z"
            fill="#1F1612"
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        )}

        {/* Face expressions */}
        {avatar.expression === 'smile' && (
          <g>
            <circle cx="40" cy="35" r="3.4" fill="#0F172A" />
            <circle cx="60" cy="35" r="3.4" fill="#0F172A" />
            <circle cx="41.2" cy="33.8" r="1.1" fill="#FFFFFF" />
            <circle cx="61.2" cy="33.8" r="1.1" fill="#FFFFFF" />
            <path d="M41 43 Q50 50 59 43" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
            <circle cx="34" cy="42" r="3" fill="#F43F5E" opacity="0.28" />
            <circle cx="66" cy="42" r="3" fill="#F43F5E" opacity="0.28" />
          </g>
        )}

        {avatar.expression === 'excited' && (
          <g>
            <circle cx="40" cy="34" r="3.6" fill="#0F172A" />
            <circle cx="60" cy="34" r="3.6" fill="#0F172A" />
            <circle cx="41.2" cy="32.7" r="1.2" fill="#FFFFFF" />
            <circle cx="61.2" cy="32.7" r="1.2" fill="#FFFFFF" />
            <path d="M39 41 H61 C60 50 40 50 39 41 Z" fill="#0F172A" />
            <rect x="42" y="41.5" width="16" height="2.8" rx="1" fill="#FFFFFF" />
          </g>
        )}

        {avatar.expression === 'wink' && (
          <g>
            <circle cx="40" cy="35" r="3.4" fill="#0F172A" />
            <circle cx="41.2" cy="33.8" r="1.1" fill="#FFFFFF" />
            <path d="M55 35 Q60 31 64 35" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
            <path d="M42 43 Q50 49 58 42" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
            <circle cx="34" cy="42" r="2.8" fill="#F43F5E" opacity="0.28" />
            <circle cx="66" cy="42" r="2.8" fill="#F43F5E" opacity="0.28" />
          </g>
        )}

        {avatar.expression === 'shades' && (
          <g>
            <rect x="30" y="30" width="18" height="10" rx="2.5" fill="#0F172A" />
            <rect x="52" y="30" width="18" height="10" rx="2.5" fill="#0F172A" />
            <rect x="47" y="32" width="6" height="3" fill="#0F172A" />
            <line x1="33" y1="33" x2="39" y2="33" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="55" y1="33" x2="61" y2="33" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M42 44 Q50 49 58 43" fill="none" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        )}

        {/* Hats */}
        {avatar.hat === 'tarbouche' && (
          <g>
            <path
              d="M32 19 L36 3 H64 L68 19 Z"
              fill={avatar.hatColor || '#DC2626'}
              stroke="#0F172A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <rect x="30" y="16" width="40" height="5" rx="2" fill="#991B1B" stroke="#0F172A" strokeWidth="2" />
            <path d="M50 4 Q66 5 69 17" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="69" cy="18" r="3" fill="#0F172A" />
          </g>
        )}

        {avatar.hat === 'cap' && (
          <g>
            <path
              d="M25 22 Q25 6 50 6 Q75 6 75 22 Z"
              fill={avatar.hatColor || '#0284C7'}
              stroke="#0F172A"
              strokeWidth="3"
            />
            <rect x="25" y="18" width="56" height="6" rx="3" fill="#0369A1" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="50" cy="13" r="3" fill="#FDE68A" />
          </g>
        )}

        {avatar.hat === 'tagelmust' && (
          <g>
            <path
              d="M22 25 Q22 5 50 5 Q78 5 78 25 Z"
              fill={avatar.hatColor || '#2563EB'}
              stroke="#0F172A"
              strokeWidth="3"
            />
            <path d="M24 17 Q50 10 76 17" fill="none" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
            <path d="M25 23 Q50 17 75 23" fill="none" stroke="#1E40AF" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M72 22 L80 42 L72 44 Z" fill={avatar.hatColor || '#2563EB'} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        )}

        {avatar.hat === 'crown' && (
          <g>
            <path
              d="M26 20 L26 6 L39 14 L50 3 L61 14 L74 6 L74 20 Z"
              fill="#F59E0B"
              stroke="#0F172A"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle cx="50" cy="13" r="3" fill="#10B981" stroke="#0F172A" strokeWidth="1.5" />
            <circle cx="35" cy="15" r="2.2" fill="#EF4444" />
            <circle cx="65" cy="15" r="2.2" fill="#3B82F6" />
          </g>
        )}

        {avatar.hat === 'headband' && (
          <g>
            <rect x="24" y="16" width="52" height="9" rx="3" fill="#059669" stroke="#0F172A" strokeWidth="2.5" />
            <polygon points="50,17 51.6,20.2 55,20.6 52.5,22.8 53.2,26 50,24.4 46.8,26 47.5,22.8 45,20.6 48.4,20.2" fill="#DC2626" />
          </g>
        )}
      </svg>
    </div>
  );
}
