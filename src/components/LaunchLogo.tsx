import React from 'react';
import { useFirebaseData } from '../hooks/useFirebaseData';

interface LaunchLogoProps {
  variant?: 'header' | 'full' | 'icon';
  className?: string;
  showSubtitle?: boolean;
  color?: 'white' | 'red' | 'currentColor';
}

export const LaunchLogo: React.FC<LaunchLogoProps> = ({
  variant = 'header',
  className = '',
  showSubtitle = false,
  color = 'white',
}) => {
  const { siteSettings } = useFirebaseData();

  if (siteSettings?.logoUrl) {
    return (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        <img
          src={siteSettings.logoUrl}
          alt={siteSettings.agencyName || 'LAUNCH'}
          className="h-9 md:h-11 w-auto object-contain max-w-[180px] rounded-lg"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        {(showSubtitle || variant === 'full') && (
          <span className="text-[10px] md:text-xs tracking-wider text-red-200/80 font-medium hidden sm:inline">
            {siteSettings.agencyTagline || 'All Your Online Business Services, In One Place.'}
          </span>
        )}
      </div>
    );
  }

  const textColorClass =
    color === 'red'
      ? 'text-red-500'
      : color === 'currentColor'
      ? 'text-current'
      : 'text-white';

  // Icon only variant
  if (variant === 'icon') {
    return (
      <svg
        viewBox="0 0 120 145"
        className={`w-auto h-9 ${textColorClass} ${className}`}
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Top angled notch */}
        <path d="M 25 2 L 48 25 L 48 76 L 25 53 Z" />
        {/* Vertical pillar */}
        <path d="M 0 38 L 22 60 L 22 142 L 0 142 Z" />
        {/* Bottom swoosh */}
        <path d="M 28 108 C 28 123 44 123 68 123 L 96 123 L 118 142 L 48 142 C 32 142 28 130 28 108 Z" />
      </svg>
    );
  }

  return (
    <div className={`inline-flex flex-col items-start ${className}`} dir="ltr">
      <div className={`flex items-center select-none ${textColorClass}`} dir="ltr">
        {/* Full Exact Vector Wordmark 'Launch' matching uploaded image */}
        <svg
          viewBox="0 0 600 145"
          className="h-8 sm:h-9 md:h-10 w-auto overflow-visible shrink-0 drop-shadow-[0_2px_14px_rgba(239,68,68,0.2)]"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* L: Top angled notch */}
          <path d="M 25 4 L 48 27 L 48 76 L 25 53 Z" />
          {/* L: Vertical pillar */}
          <path d="M 0 38 L 22 60 L 22 140 L 0 140 Z" />
          {/* L: Bottom swoosh */}
          <path d="M 28 108 C 28 123 44 123 68 123 L 96 123 L 118 140 L 48 140 C 32 140 28 130 28 108 Z" />

          {/* Letter 'a' */}
          <path d="M 165 46 C 139 46 120 66 120 92 C 120 118 139 138 165 138 C 179 138 191 130 196 121 L 196 138 L 214 138 L 214 48 L 196 48 L 196 63 C 191 53 179 46 165 46 Z M 167 64 C 182 64 196 76 196 92 C 196 108 182 120 167 120 C 151 120 138 108 138 92 C 138 76 151 64 167 64 Z" />

          {/* Letter 'u' */}
          <path d="M 232 48 L 250 48 L 250 94 C 250 110 260 120 274 120 C 288 120 298 110 298 94 L 298 48 L 316 48 L 316 94 C 316 121 298 138 274 138 C 250 138 232 121 232 94 Z" />

          {/* Letter 'n' */}
          <path d="M 334 48 L 352 48 L 352 64 C 358 53 370 46 384 46 C 408 46 418 60 418 84 L 418 138 L 400 138 L 400 86 C 400 71 392 64 380 64 C 366 64 352 74 352 92 L 352 138 L 334 138 Z" />

          {/* Letter 'c' */}
          <path d="M 495 68 L 481 80 C 474 70 465 64 454 64 C 438 64 426 76 426 92 C 426 108 438 120 454 120 C 465 120 474 114 481 104 L 495 116 C 484 130 470 138 454 138 C 426 138 408 118 408 92 C 408 66 426 46 454 46 C 470 46 484 54 495 68 Z" />

          {/* Letter 'h' */}
          <path d="M 510 24 L 528 24 L 528 64 C 534 53 546 46 560 46 C 584 46 594 60 594 84 L 594 138 L 576 138 L 576 86 C 576 71 568 64 556 64 C 542 64 528 74 528 92 L 528 138 L 510 138 Z" />
        </svg>
      </div>

      {(showSubtitle || variant === 'full') && (
        <span className="text-[10px] md:text-xs tracking-wider text-red-200/80 font-medium mt-1 text-left">
          {siteSettings.agencyTagline || 'All Your Online Business Services, In One Place.'}
        </span>
      )}
    </div>
  );
};
