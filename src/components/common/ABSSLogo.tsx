import { useState } from 'react';

interface ABSSLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

/**
 * Official ABSS Global Corporation logo extracted from abssglobalcorporation.com.
 * Preserves original colors and proportions; uses a crisp paper surface on dark
 * backgrounds so both the dark emblem ring and red lettering remain clearly legible.
 */
export function ABSSLogo({ variant = 'dark', className = '' }: ABSSLogoProps) {
  const [hasImageError, setHasImageError] = useState(false);

  if (!hasImageError) {
    const isOnDark = variant === 'light';

    return (
      <div
        className={`inline-flex items-center ${
          isOnDark ? 'bg-abss-card px-2.5 sm:px-3 py-1.5 rounded-[2px]' : ''
        } ${className}`}
      >
        <img
          src="/assets/images/ABSS_logo.png"
          alt="ABSS Global Corporation"
          width={1024}
          height={318}
          className="h-8 sm:h-10 w-auto object-contain block"
          onError={() => setHasImageError(true)}
        />
      </div>
    );
  }

  const isLight = variant === 'light';

  return (
    <div className={`inline-flex flex-col select-none leading-none ${className}`}>
      <span
        className={`font-extrabold tracking-[0.14em] text-[15px] ${
          isLight ? 'text-abss-light' : 'text-abss-text'
        }`}
      >
        ABSS GLOBAL
      </span>
      <span
        className={`text-xs font-medium tracking-[0.2em] uppercase mt-1 ${
          isLight ? 'text-abss-light-muted' : 'text-abss-muted'
        }`}
      >
        CORPORATION
      </span>
    </div>
  );
}
