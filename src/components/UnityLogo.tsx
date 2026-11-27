import React from 'react';

interface UnityLogoProps {
  variant?: 'header' | 'headerDark' | 'crest' | 'light' | 'badge';
  className?: string;
}

const OFFICIAL_LOGO_SRC = '/assets/aistudio/image_2d8689f1.png';
const OFFICIAL_SHIELD_SRC = '/assets/aistudio/unity_shield_favicon.png';

/**
 * Official Unity Leather Brand Mark using the supplied original logo asset.
 */
export const UnityLogo: React.FC<UnityLogoProps> = ({ variant = 'header', className = '' }) => {
  if (variant === 'crest') {
    return (
      <img
        src={OFFICIAL_LOGO_SRC}
        alt="Unity Leather Official Emblem"
        className={`block h-24 sm:h-28 w-auto max-w-full object-contain border border-[#B58A4A]/50 shadow-sm select-none ${className}`}
        draggable={false}
      />
    );
  }

  if (variant === 'headerDark') {
    return (
      <img
        src={OFFICIAL_LOGO_SRC}
        alt="Unity Leather"
        className={`block h-11 sm:h-12 lg:h-[52px] w-auto max-w-[160px] object-contain shrink-0 select-none ${className}`}
        draggable={false}
      />
    );
  }

  if (variant === 'badge') {
    return (
      <img
        src={OFFICIAL_LOGO_SRC}
        alt="Unity Leather"
        className={`block h-10 sm:h-12 w-auto object-contain border border-[#B58A4A]/55 shadow-md select-none ${className}`}
        draggable={false}
      />
    );
  }

  return (
    <img
      src={OFFICIAL_LOGO_SRC}
      alt="Unity Leather"
      className={`block h-12 sm:h-14 w-auto max-w-full object-contain shrink-0 select-none ${className}`}
      draggable={false}
    />
  );
};

export const ShieldEmblem: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <img
    src={OFFICIAL_SHIELD_SRC}
    alt=""
    aria-hidden="true"
    className={`object-contain select-none ${className}`}
    draggable={false}
  />
);
