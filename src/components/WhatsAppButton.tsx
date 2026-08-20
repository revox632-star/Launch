import React from 'react';
import { MessageCircle } from 'lucide-react';
import { getWhatsAppUrl, normalizePhoneNumberForWhatsApp } from '../lib/phoneUtils';
import { useLanguage } from '../context/LanguageContext';

interface WhatsAppButtonProps {
  phone?: string | null;
  message?: string;
  className?: string;
  size?: 'xs' | 'sm' | 'md';
  showLabel?: boolean;
  label?: string;
  name?: string;
  customerName?: string;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  phone,
  message,
  className = '',
  size = 'sm',
  showLabel = false,
  label,
  name,
  customerName,
}) => {
  const { lang } = useLanguage();
  const displayName = name || customerName;
  const waUrl = getWhatsAppUrl(
    phone,
    message || (displayName ? (lang === 'ar' ? `مرحباً ${displayName}، يسعدنا التواصل معك من وكالة LAUNCH.` : `Hello ${displayName}, reaching out from LAUNCH Agency.`) : undefined)
  );

  const isAvailable = Boolean(waUrl);

  const defaultTooltip = lang === 'ar' ? 'محادثة عبر واتساب' : 'Open WhatsApp';
  const buttonLabel = label || (lang === 'ar' ? 'واتساب' : 'WhatsApp');

  const sizeClasses = {
    xs: 'p-1 text-[10px] gap-1',
    sm: 'p-1.5 text-xs gap-1.5',
    md: 'px-3 py-1.5 text-xs gap-2',
  };

  const iconSizes = {
    xs: 'w-3 h-3',
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
  };

  if (!isAvailable) {
    return null;
  }

  return (
    <a
      href={waUrl!}
      target="_blank"
      rel="noopener noreferrer"
      title={defaultTooltip}
      aria-label={defaultTooltip}
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center justify-center font-bold rounded-lg transition-all shadow-sm ${
        sizeClasses[size]
      } bg-emerald-950/80 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-800/80 hover:border-emerald-500 cursor-pointer group ${className}`}
    >
      <MessageCircle className={`${iconSizes[size]} text-emerald-400 group-hover:text-white transition-colors shrink-0`} />
      {showLabel && <span className="truncate">{buttonLabel}</span>}
    </a>
  );
};
