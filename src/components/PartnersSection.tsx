import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { Building2, ExternalLink } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { db, collection, onSnapshot } from '../lib/firebase';
import { PartnerItem } from '../types';

interface PartnersSectionProps {
  onOpenConsultationModal?: () => void;
}

export const PartnersSection: React.FC<PartnersSectionProps> = ({ onOpenConsultationModal }) => {
  const { lang } = useLanguage();
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  // Real-time listener for partners collection in Firestore
  useEffect(() => {
    let isMounted = true;
    const partnersRef = collection(db, 'partners');

    const unsubscribe = onSnapshot(
      partnersRef,
      (snapshot) => {
        if (!isMounted) return;
        if (!snapshot.empty) {
          const list: PartnerItem[] = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<PartnerItem, 'id'>),
          }));
          setPartners(list);
        } else {
          setPartners([]);
        }
        setLoading(false);
      },
      (error) => {
        console.warn('Partners Firestore snapshot listener:', error);
        if (isMounted) setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const handleImageError = (key: string) => {
    setImgErrors((prev) => ({ ...prev, [key]: true }));
  };

  // Filter out any invalid items and ensure either name or logoUrl exists
  const validPartners = useMemo(() => {
    return partners.filter((p) => p && (Boolean(p.name?.trim()) || Boolean(p.logoUrl?.trim())));
  }, [partners]);

  // Dynamically compute the infinite marquee items sequence to ensure 0 gap on any screen width
  const marqueeItems = useMemo(() => {
    if (validPartners.length === 0) return [];

    // Guarantee the base sequence has at least 16 items so half the track spans well past 4K viewports
    const repeatFactor = Math.max(2, Math.ceil(18 / validPartners.length));
    const baseSequence: PartnerItem[] = [];
    for (let i = 0; i < repeatFactor; i++) {
      baseSequence.push(...validPartners);
    }

    // Duplicate exactly once: [Track A, Track B] to create a flawless 50% translation loop
    return [...baseSequence, ...baseSequence];
  }, [validPartners]);

  // Dynamically adjust animation duration according to count to preserve constant, smooth velocity
  const animationDuration = useMemo(() => {
    const halfCount = marqueeItems.length / 2;
    // ~2.6 seconds per item creates a steady, high-end drift
    return Math.max(20, halfCount * 2.6);
  }, [marqueeItems]);

  return (
    <section
      id="partners-section"
      className="relative py-8 sm:py-10 bg-neutral-950/70 border-y border-neutral-900 overflow-hidden select-none backdrop-blur-md"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-80 h-32 bg-red-950/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-80 h-32 bg-neutral-900/30 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Subtle Headline */}
        <div className="text-center mb-6">
          <p className="text-[11px] sm:text-xs uppercase tracking-[0.25em] text-neutral-400 font-bold">
            {lang === 'ar'
              ? 'العلامات التجارية والشركاء الموثوقون'
              : 'TRUSTED BY GLOBAL BRANDS & INDUSTRY LEADERS'}
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center gap-8 py-4 opacity-50 animate-pulse">
            <div className="h-8 w-28 bg-neutral-800 rounded-lg" />
            <div className="h-8 w-32 bg-neutral-800 rounded-lg hidden sm:block" />
            <div className="h-8 w-24 bg-neutral-800 rounded-lg" />
            <div className="h-8 w-36 bg-neutral-800 rounded-lg hidden md:block" />
          </div>
        ) : validPartners.length === 0 ? (
          /* Empty State */
          <div className="text-center py-6 text-neutral-500 font-medium max-w-md mx-auto">
            <Building2 className="w-8 h-8 text-neutral-600 mx-auto mb-2" />
            <p className="text-xs text-neutral-400">
              {lang === 'ar' ? 'شركاء النجاح والعلامات التجارية' : 'Partner Brands Network'}
            </p>
          </div>
        ) : (
          /* Marquee Container with smooth infinite stream */
          <div className="relative w-full overflow-hidden py-2 group">
            {/* Left & Right Fade Gradient Masks for Smooth Infinite Stream */}
            <div className="absolute left-0 top-0 bottom-0 w-20 sm:w-40 bg-gradient-to-r from-neutral-950 via-neutral-950/80 to-transparent z-20 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-20 sm:w-40 bg-gradient-to-l from-neutral-950 via-neutral-950/80 to-transparent z-20 pointer-events-none" />

            {/* Continuous Seamless Infinite Ticker Loop (forced dir="ltr" to maintain deterministic linear translation across RTL and LTR) */}
            <div dir="ltr" className="w-full flex overflow-hidden">
              <motion.div
                className="flex items-center gap-12 sm:gap-20 shrink-0 pr-12 sm:pr-20 will-change-transform"
                animate={{
                  x: ['0%', '-50%'],
                }}
                transition={{
                  x: {
                    repeat: Infinity,
                    repeatType: 'loop',
                    duration: animationDuration,
                    ease: 'linear',
                  },
                }}
              >
                {marqueeItems.map((partner, index) => {
                  const errorKey = `${partner.id}-${index}`;
                  const hasValidLogo = Boolean(partner.logoUrl?.trim() && !imgErrors[errorKey]);

                  const logoContent = (
                    <div className="group/logo relative flex items-center justify-center h-12 sm:h-16 px-4 sm:px-6 shrink-0 transition-all duration-300 cursor-pointer">
                      {hasValidLogo ? (
                        <img
                          src={partner.logoUrl}
                          alt={partner.name || 'Partner Logo'}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={() => handleImageError(errorKey)}
                          className="max-h-8 sm:max-h-12 max-w-[130px] sm:max-w-[180px] w-auto h-auto object-contain filter grayscale brightness-125 opacity-60 group-hover/logo:grayscale-0 group-hover/logo:opacity-100 group-hover/logo:brightness-100 group-hover/logo:scale-110 transition-all duration-300"
                        />
                      ) : (
                        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-neutral-900/70 border border-neutral-800/90 group-hover/logo:border-red-500/50 group-hover/logo:bg-neutral-900 transition-all">
                          <Building2 className="w-4 h-4 text-red-500/70 group-hover/logo:text-red-400 shrink-0" />
                          <span className="text-xs sm:text-sm font-extrabold tracking-wider uppercase text-neutral-300 group-hover/logo:text-white whitespace-nowrap">
                            {partner.name || 'Partner'}
                          </span>
                        </div>
                      )}

                      {/* Tooltip / External link indicator on hover if link exists */}
                      {partner.websiteUrl && (
                        <span className="absolute -top-1 -right-1 opacity-0 group-hover/logo:opacity-100 transition-opacity p-0.5 rounded-full bg-neutral-800/90 text-neutral-400">
                          <ExternalLink className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                  );

                  return partner.websiteUrl ? (
                    <a
                      key={`${partner.id}-${index}`}
                      href={partner.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block focus:outline-none shrink-0"
                      title={partner.name}
                    >
                      {logoContent}
                    </a>
                  ) : (
                    <div key={`${partner.id}-${index}`} title={partner.name} className="shrink-0">
                      {logoContent}
                    </div>
                  );
                })}
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
