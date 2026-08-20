import React, { useState } from 'react';
import { useFirebaseData } from '../hooks/useFirebaseData';

export interface SocialLink {
  name: string;
  icon: 'facebook' | 'instagram' | 'tiktok' | 'youtube';
  color: string;
  bgGradient: string;
  glowColor: string;
  trailColor: string;
  url: string;
}

export const socialPlatforms: SocialLink[] = [
  {
    name: 'Facebook',
    icon: 'facebook',
    color: '#1877F2',
    bgGradient: 'from-blue-600 to-blue-800',
    glowColor: 'rgba(24, 119, 242, 0.6)',
    trailColor: '#1877F2',
    url: 'https://facebook.com',
  },
  {
    name: 'Instagram',
    icon: 'instagram',
    color: '#E4405F',
    bgGradient: 'from-pink-500 via-red-500 to-yellow-500',
    glowColor: 'rgba(228, 64, 95, 0.6)',
    trailColor: '#E4405F',
    url: 'https://instagram.com',
  },
  {
    name: 'TikTok',
    icon: 'tiktok',
    color: '#00F2FE',
    bgGradient: 'from-neutral-900 via-cyan-500 to-pink-500',
    glowColor: 'rgba(0, 242, 254, 0.6)',
    trailColor: '#00F2FE',
    url: 'https://tiktok.com',
  },
  {
    name: 'YouTube',
    icon: 'youtube',
    color: '#FF0000',
    bgGradient: 'from-red-600 to-red-800',
    glowColor: 'rgba(255, 0, 0, 0.6)',
    trailColor: '#FF0000',
    url: 'https://youtube.com',
  },
];

interface SocialCometBarProps {
  layout?: 'row' | 'column' | 'floating';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const SocialCometBar: React.FC<SocialCometBarProps> = ({
  layout = 'row',
  size = 'md',
  className = '',
}) => {
  const { siteSettings } = useFirebaseData();
  const [activeHover, setActiveHover] = useState<string | null>(null);

  const buttonSizeClass =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const iconSizeClass =
    size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';
  const gapClass =
    size === 'sm' ? 'gap-2' : size === 'lg' ? 'gap-4' : 'gap-2.5';

  const dynamicPlatforms: SocialLink[] = [
    {
      name: 'Facebook',
      icon: 'facebook',
      color: '#1877F2',
      bgGradient: 'from-blue-600 to-blue-800',
      glowColor: 'rgba(24, 119, 242, 0.6)',
      trailColor: '#1877F2',
      url: siteSettings.facebookUrl || 'https://facebook.com',
    },
    {
      name: 'Instagram',
      icon: 'instagram',
      color: '#E4405F',
      bgGradient: 'from-pink-500 via-red-500 to-yellow-500',
      glowColor: 'rgba(228, 64, 95, 0.6)',
      trailColor: '#E4405F',
      url: siteSettings.instagramUrl || 'https://instagram.com',
    },
    {
      name: 'TikTok',
      icon: 'tiktok',
      color: '#00F2FE',
      bgGradient: 'from-neutral-900 via-cyan-500 to-pink-500',
      glowColor: 'rgba(0, 242, 254, 0.6)',
      trailColor: '#00F2FE',
      url: siteSettings.tiktokUrl || 'https://tiktok.com',
    },
    {
      name: 'YouTube',
      icon: 'youtube',
      color: '#FF0000',
      bgGradient: 'from-red-600 to-red-800',
      glowColor: 'rgba(255, 0, 0, 0.6)',
      trailColor: '#FF0000',
      url: siteSettings.youtubeUrl || 'https://youtube.com',
    },
  ];

  const renderSvgIcon = (icon: SocialLink['icon']) => {
    switch (icon) {
      case 'facebook':
        return (
          <svg className={`${iconSizeClass} fill-current`} viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
        );
      case 'instagram':
        return (
          <svg className={`${iconSizeClass} fill-current`} viewBox="0 0 24 24">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
          </svg>
        );
      case 'tiktok':
        return (
          <svg className={`${iconSizeClass} fill-current`} viewBox="0 0 24 24">
            <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.82.57-1.32 1.54-1.33 2.54-.01.8.31 1.59.88 2.14.7.67 1.72.95 2.66.75.98-.18 1.83-.87 2.22-1.78.31-.72.43-1.52.41-2.31.03-4.83.01-9.67.02-14.5z" />
          </svg>
        );
      case 'youtube':
        return (
          <svg className={`${iconSizeClass} fill-current`} viewBox="0 0 24 24">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
          </svg>
        );
    }
  };

  return (
    <div
      className={`flex items-center ${gapClass} ${
        layout === 'column' ? 'flex-col' : 'flex-row'
      } ${className}`}
    >
      {dynamicPlatforms.map((platform) => {
        const isHovered = activeHover === platform.name;

        return (
          <div key={platform.name} className="relative group">
            {/* Comet / Meteor Trail Shooting Line Effect */}
            <div
              className={`absolute top-1/2 left-1/2 -translate-y-1/2 transition-all duration-500 pointer-events-none rounded-full blur-[1px] ${
                isHovered
                  ? 'w-24 -translate-x-full opacity-100 scale-100'
                  : 'w-12 -translate-x-3/4 opacity-40 scale-75'
              }`}
              style={{
                height: '3px',
                background: `linear-gradient(90deg, transparent 0%, ${platform.trailColor} 50%, white 100%)`,
                boxShadow: `0 0 12px ${platform.trailColor}, 0 0 20px ${platform.trailColor}`,
              }}
            />

            {/* Glowing comet head particle line */}
            {isHovered && (
              <span
                className="absolute -top-1 -right-2 w-2 h-2 rounded-full animate-ping pointer-events-none"
                style={{ backgroundColor: platform.trailColor }}
              />
            )}

            {/* Circular Badge Button */}
            <a
              href={platform.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={platform.name}
              onMouseEnter={() => setActiveHover(platform.name)}
              onMouseLeave={() => setActiveHover(null)}
              className={`relative z-10 flex items-center justify-center ${buttonSizeClass} rounded-full text-white bg-neutral-900 border border-neutral-700/60 shadow-lg transition-all duration-300 hover:scale-110 hover:-translate-y-0.5`}
              style={{
                boxShadow: isHovered
                  ? `0 0 25px ${platform.glowColor}, inset 0 0 12px rgba(255,255,255,0.2)`
                  : '0 4px 12px rgba(0,0,0,0.5)',
                borderColor: isHovered ? platform.trailColor : undefined,
              }}
            >
              {/* Internal subtle brand accent background */}
              <span
                className={`absolute inset-0 rounded-full opacity-20 transition-opacity duration-300 ${
                  isHovered ? 'opacity-90' : 'group-hover:opacity-40'
                }`}
                style={{
                  background: `radial-gradient(circle, ${platform.trailColor} 0%, transparent 80%)`,
                }}
              />

              <div className="relative z-10">{renderSvgIcon(platform.icon)}</div>
            </a>
          </div>
        );
      })}
    </div>
  );
};
