import React from 'react';
import { motion } from 'motion/react';
import { Rocket, Calendar, ArrowRight, ShieldCheck, Zap, Sparkles } from 'lucide-react';
import { useFirebaseData } from '../hooks/useFirebaseData';
import { useLanguage } from '../context/LanguageContext';

interface HeroSectionProps {
  onOpenStartModal: () => void;
  onOpenConsultationModal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenStartModal,
  onOpenConsultationModal,
}) => {
  const { siteSettings } = useFirebaseData();
  const { t, lang } = useLanguage();

  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Red ambient radial spotlight glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Main Headline */}
        <motion.h1
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white uppercase font-sans leading-tight mb-6"
        >
          {lang === 'ar' ? (
            <>
              {(!siteSettings.heroTitle || siteSettings.heroTitle === 'ALL ONLINE BUSINESS SERVICES')
                ? t('hero.title')
                : siteSettings.heroTitle}{' '}
              <span className="bg-gradient-to-r from-white via-red-300 to-red-500 bg-clip-text text-transparent">
                {(!siteSettings.heroHighlight || siteSettings.heroHighlight === 'IN ONE PLACE')
                  ? t('hero.highlight')
                  : siteSettings.heroHighlight}
              </span>
            </>
          ) : (
            <>
              {siteSettings.heroTitle || 'ALL ONLINE BUSINESS SERVICES'}{' '}
              <span className="bg-gradient-to-r from-white via-red-300 to-red-500 bg-clip-text text-transparent">
                {siteSettings.heroHighlight || 'IN ONE PLACE'}
              </span>
            </>
          )}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg sm:text-xl md:text-2xl text-neutral-300 max-w-3xl mx-auto font-light leading-relaxed mb-10"
        >
          {lang === 'ar' ? t('hero.subtitle') : (siteSettings.heroSubtitle || t('hero.subtitle'))}
        </motion.p>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mb-20"
        >
          {/* START NOW Button */}
          <button
            onClick={onOpenStartModal}
            className="w-full sm:w-auto px-8 py-4 rounded-full text-sm font-extrabold uppercase tracking-wider text-white bg-gradient-to-r from-red-600 via-red-500 to-red-700 hover:from-red-500 hover:to-red-600 shadow-xl shadow-red-600/40 hover:shadow-red-500/60 hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer group"
          >
            <Rocket className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span>{lang === 'ar' ? t('hero.ctaStart') : (siteSettings.heroCtaText || t('hero.ctaStart'))}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
          </button>

          {/* BOOK CONSULTATION Button */}
          <button
            onClick={onOpenConsultationModal}
            className="w-full sm:w-auto px-8 py-4 rounded-full text-sm font-extrabold uppercase tracking-wider text-neutral-200 bg-neutral-900/90 border-2 border-red-500/50 hover:border-red-400 hover:text-white shadow-lg hover:shadow-red-900/40 hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Calendar className="w-5 h-5 text-red-400" />
            <span>{lang === 'ar' ? t('hero.ctaConsult') : (siteSettings.heroCtaSecondaryText || t('hero.ctaConsult'))}</span>
          </button>
        </motion.div>

        {/* Why Launch? Section Card matching image */}
        <motion.div
          id="why-us"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative max-w-4xl mx-auto rounded-3xl p-8 md:p-12 bg-neutral-950/70 border border-red-900/40 backdrop-blur-xl shadow-2xl shadow-red-950/40 overflow-hidden"
        >
          {/* Subtle glow backdrop behind card */}
          <div className="absolute inset-0 bg-gradient-to-b from-red-950/20 via-transparent to-red-950/30 pointer-events-none" />

          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
            {lang === 'ar' ? t('hero.whyTitle') : (siteSettings.whyUsHeadline || t('hero.whyTitle'))}
          </h2>

          <p className="text-neutral-300 text-base md:text-lg max-w-2xl mx-auto font-light leading-relaxed mb-8">
            {lang === 'ar' ? t('hero.whyDesc') : (siteSettings.whyUsDescription || t('hero.whyDesc'))}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-neutral-800/80">
            <div className="flex items-center justify-center gap-3 text-neutral-200 text-sm font-bold">
              <Zap className="w-5 h-5 text-red-500 shrink-0" />
              <span>{lang === 'ar' ? 'سرعة فائقة في التنفيذ' : 'Fast Turnaround'}</span>
            </div>
            <div className="flex items-center justify-center gap-3 text-neutral-200 text-sm font-bold">
              <ShieldCheck className="w-5 h-5 text-red-500 shrink-0" />
              <span>{lang === 'ar' ? 'فريق خبراء متخصص' : 'Dedicated Experts'}</span>
            </div>
            <div className="flex items-center justify-center gap-3 text-neutral-200 text-sm font-bold">
              <Sparkles className="w-5 h-5 text-red-500 shrink-0" />
              <span>{lang === 'ar' ? 'حلول شاملة ومبتكرة' : 'All-In-One Execution'}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

