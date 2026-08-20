import React from 'react';
import { motion } from 'motion/react';
import { LaunchLogo } from './LaunchLogo';
import { SocialCometBar } from './SocialCometBar';
import { Mail, Phone, Rocket, Heart, ExternalLink, MapPin } from 'lucide-react';
import { useFirebaseData } from '../hooks/useFirebaseData';
import { useLanguage } from '../context/LanguageContext';

interface FooterProps {
  onOpenStartModal: () => void;
  onOpenConsultationModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenStartModal,
  onOpenConsultationModal,
}) => {
  const { siteSettings } = useFirebaseData();
  const { t, lang } = useLanguage();

  return (
    <footer className="relative bg-neutral-950 border-t border-red-900/40 text-neutral-400 overflow-hidden pt-16 pb-12">
      {/* Background Subtle Red Spotlight */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-red-950/20 rounded-full blur-[160px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.6 }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-neutral-900">
          {/* Col 1 & 2: Brand & Social Meteor Bar */}
          <div className="lg:col-span-2 space-y-6">
            <LaunchLogo variant="full" showSubtitle={true} />

            <p className="text-sm text-neutral-300 max-w-sm font-light leading-relaxed">
              {siteSettings.footerAboutText || (lang === 'ar' ? t('footer.tagline') : (siteSettings.agencyTagline || t('footer.tagline')))}
            </p>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-red-400 mb-3">
                {t('footer.social')}
              </h4>
              <SocialCometBar layout="row" />
            </div>
          </div>

          {/* Col 3: Services */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              {t('nav.services')}
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a href="#services" className="hover:text-red-400 transition-colors">
                  {t('services.graphicDesign')}
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-red-400 transition-colors">
                  {t('services.videoEditing')}
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-red-400 transition-colors">
                  {t('services.ai')}
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-red-400 transition-colors">
                  {t('services.programming')}
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-red-400 transition-colors">
                  {t('services.mediaBuying')}
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Navigation */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              {t('footer.quickLinks')}
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a href="#why-us" className="hover:text-red-400 transition-colors">
                  {t('nav.about')}
                </a>
              </li>
              <li>
                <a href="#showcase" className="hover:text-red-400 transition-colors">
                  {t('nav.portfolio')}
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-red-400 transition-colors">
                  {t('nav.reviews')}
                </a>
              </li>
              <li>
                <button
                  onClick={onOpenStartModal}
                  className="hover:text-red-400 transition-colors text-left rtl:text-right cursor-pointer"
                >
                  {t('nav.startNow')}
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenConsultationModal}
                  className="hover:text-red-400 transition-colors text-left rtl:text-right cursor-pointer"
                >
                  {t('nav.consultation')}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 5: Direct Contact */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              {t('footer.contactUs')}
            </h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-red-500 shrink-0" />
                <span>{siteSettings.contactEmail || 'contact@launch.com'}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-red-500 shrink-0" />
                <span>{siteSettings.contactPhone || '+1 (800) 555-LAUNCH'}</span>
              </li>
              {siteSettings.contactAddress && (
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <span className="text-[11px] leading-tight text-neutral-400">{siteSettings.contactAddress}</span>
                </li>
              )}
            </ul>

            <div className="mt-6 pt-4 border-t border-neutral-900">
              <button
                onClick={onOpenStartModal}
                className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 font-extrabold text-xs text-white uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-red-600/30"
              >
                <Rocket className="w-3.5 h-3.5" />
                <span>{t('nav.startNow')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar with Developer Signature & Redirect */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-neutral-400 gap-4">
          <p>© {new Date().getFullYear()} {siteSettings.agencyName || 'Launch Agency'}. {siteSettings.footerCopyrightText || t('footer.rights')}</p>

          {/* Developer Credit & Clickable Link */}
          {siteSettings.showDeveloperCredit !== false && (
            <div className="flex items-center gap-1.5 text-xs text-neutral-400 bg-neutral-900/70 border border-neutral-800 px-3.5 py-1.5 rounded-full shadow-inner">
              <span>
                {lang === 'ar'
                  ? (siteSettings.developerTextAr || 'تم التصميم والتطوير بواسطة')
                  : (siteSettings.developerText || 'Designed & Developed by')}
              </span>
              <a
                href={siteSettings.developerUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="font-extrabold text-red-400 hover:text-white bg-neutral-950 hover:bg-red-600/30 border border-red-500/40 hover:border-red-500 px-2 py-0.5 rounded-md transition-all flex items-center gap-1 shadow-sm group"
                title={siteSettings.developerUrl ? `Open ${siteSettings.developerName || 'revox'}` : undefined}
              >
                <span className="font-mono text-[11px] uppercase tracking-wider font-bold group-hover:underline">
                  {siteSettings.developerName || 'revox'}
                </span>
                <ExternalLink className="w-3 h-3 text-red-400 group-hover:text-white transition-colors" />
              </a>
            </div>
          )}

          <div className="flex items-center gap-1 text-neutral-500">
            <span>{lang === 'ar' ? 'جميع خدمات الأعمال والبيزنس أونلاين في مكان واحد' : (siteSettings.heroTitle || 'All Online Business Services In One Place')}</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
          </div>
        </div>
      </motion.div>
    </footer>
  );
};

