import React, { useState, useEffect } from 'react';
import { LaunchLogo } from './LaunchLogo';
import { SocialCometBar } from './SocialCometBar';
import { Menu, X, Rocket, Calendar, ShieldCheck, Lock, Globe, User, LogOut } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface NavbarProps {
  onOpenStartModal: () => void;
  onOpenConsultationModal: () => void;
  onOpenAdminLogin: () => void;
  isAdminLoggedIn: boolean;
  isUserLoggedIn?: boolean;
  userName?: string;
  onOpenAdminDashboard: () => void;
  onOpenUserProfile?: () => void;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenStartModal,
  onOpenConsultationModal,
  onOpenAdminLogin,
  isAdminLoggedIn,
  isUserLoggedIn = false,
  userName,
  onOpenAdminDashboard,
  onOpenUserProfile,
  onLogout,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang, toggleLang, t } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-neutral-950/90 backdrop-blur-md border-b border-red-950/40 py-2.5 shadow-2xl shadow-red-950/20'
          : 'bg-gradient-to-b from-black/80 via-black/40 to-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <a href="#" className="flex items-center focus:outline-none shrink-0">
            <LaunchLogo variant="header" />
          </a>

          {/* Center Navigation Links removed as requested */}

          {/* Social Comet Icons, Language Switcher & Header CTA Buttons */}
          <div className="hidden sm:flex items-center gap-3">
            <SocialCometBar layout="row" size="sm" className="hidden xl:flex" />

            {/* Language Switcher Button */}
            <button
              onClick={toggleLang}
              className="h-9 px-3 rounded-full text-xs font-bold text-white bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-700/80 hover:border-red-500/60 transition-all flex items-center gap-1.5 cursor-pointer shadow-md shrink-0"
              title={lang === 'ar' ? 'Switch to English' : 'التحويل للغة العربية'}
            >
              <Globe className="w-3.5 h-3.5 text-red-400" />
              <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
            </button>

            {/* Action Buttons on the Right */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Button 1: Sign In / User Account / Admin */}
              {isAdminLoggedIn ? (
                <button
                  onClick={onOpenAdminDashboard}
                  className="h-9 px-3.5 rounded-full text-xs font-bold text-red-400 bg-red-950/80 border border-red-600/60 hover:bg-red-900/90 hover:text-red-300 transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-red-950/40 shrink-0"
                  title={t('nav.adminDashboard')}
                >
                  <ShieldCheck className="w-4 h-4 text-red-400 animate-pulse" />
                  <span className="hidden md:inline">{t('nav.adminDashboard')}</span>
                </button>
              ) : isUserLoggedIn ? (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={onOpenUserProfile}
                    className="h-9 px-3 rounded-full text-xs font-bold text-neutral-200 bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-700/60 hover:border-emerald-500/60 transition-all flex items-center gap-1.5 cursor-pointer shadow-md shrink-0"
                    title={t('nav.myAccount')}
                  >
                    <User className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="truncate max-w-[100px]">{userName || t('nav.myAccount')}</span>
                  </button>
                  {onLogout && (
                    <button
                      onClick={onLogout}
                      className="h-9 w-9 rounded-full bg-neutral-900/90 hover:bg-red-950/80 text-neutral-400 hover:text-red-400 border border-neutral-800 transition-all flex items-center justify-center cursor-pointer"
                      title={t('nav.signOut')}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                <button
                  onClick={onOpenAdminLogin}
                  className="h-9 px-3.5 rounded-full text-xs font-bold text-neutral-200 bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-700/60 hover:border-red-500/60 transition-all flex items-center gap-1.5 cursor-pointer shadow-md shrink-0 group"
                  title={t('nav.signIn')}
                >
                  <Lock className="w-4 h-4 text-red-400 group-hover:scale-110 transition-transform" />
                  <span>{t('nav.signIn')}</span>
                </button>
              )}

              {/* Button 2: START NOW */}
              <button
                onClick={onOpenStartModal}
                className="relative group overflow-hidden h-9 px-4 rounded-full text-xs font-extrabold uppercase tracking-wider text-white bg-gradient-to-r from-red-600 via-red-500 to-red-700 shadow-lg shadow-red-600/30 hover:shadow-red-500/50 hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="absolute inset-0 w-full h-full bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <Rocket className="w-4 h-4 text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                <span>{t('nav.startNow')}</span>
              </button>

              {/* Button 3: Book consultation */}
              <button
                onClick={onOpenConsultationModal}
                className="h-9 px-3.5 rounded-full text-xs font-bold tracking-wide text-neutral-200 bg-neutral-900/90 hover:bg-neutral-800 border border-red-500/40 hover:border-red-500 hover:text-white shadow-md transition-all duration-300 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 group"
              >
                <Calendar className="w-4 h-4 text-red-400 group-hover:scale-110 transition-transform" />
                <span className="hidden lg:inline">{t('nav.consultation')}</span>
                <span className="lg:hidden">{t('nav.consultation')}</span>
              </button>
            </div>
          </div>

          {/* Mobile Menu Toggle & Compact Header CTAs */}
          <div className="flex sm:hidden items-center gap-1.5">
            <button
              onClick={toggleLang}
              className="h-8 px-2.5 rounded-full text-[11px] font-bold text-white bg-neutral-900 border border-neutral-700 cursor-pointer flex items-center gap-1"
            >
              <Globe className="w-3.5 h-3.5 text-red-400" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            {isAdminLoggedIn ? (
              <button
                onClick={onOpenAdminDashboard}
                className="h-8 px-2.5 rounded-full text-[11px] font-bold text-red-400 bg-red-950 border border-red-700 cursor-pointer flex items-center gap-1"
                title={t('nav.adminDashboard')}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
              </button>
            ) : isUserLoggedIn ? (
              <button
                onClick={onOpenUserProfile}
                className="h-8 px-2.5 rounded-full text-[11px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-700 cursor-pointer flex items-center gap-1"
                title={userName || t('nav.myAccount')}
              >
                <User className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={onOpenAdminLogin}
                className="h-8 w-8 rounded-full bg-neutral-900 text-neutral-300 border border-neutral-700/50 flex items-center justify-center cursor-pointer"
                title={t('nav.signIn')}
              >
                <Lock className="w-3.5 h-3.5 text-red-400" />
              </button>
            )}

            <button
              onClick={onOpenStartModal}
              className="h-8 px-3 rounded-full text-[11px] font-extrabold uppercase text-white bg-gradient-to-r from-red-600 to-red-700 shadow-md cursor-pointer flex items-center gap-1"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>{t('nav.startNow')}</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="h-8 w-8 flex items-center justify-center rounded-full bg-neutral-900/80 text-neutral-300 hover:text-white border border-neutral-800 focus:outline-none"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-neutral-950/95 backdrop-blur-xl border-b border-red-900/30 px-4 pt-4 pb-6 space-y-4 shadow-2xl">
          <div className="flex flex-col space-y-3">
            <a
              href="#services"
              onClick={() => setMobileMenuOpen(false)}
              className="text-neutral-200 hover:text-red-400 py-2 border-b border-neutral-800/80 text-sm font-medium flex items-center justify-between"
            >
              <span>{t('nav.services')}</span>
              <span className="text-xs text-neutral-500">→</span>
            </a>
            <a
              href="#why-us"
              onClick={() => setMobileMenuOpen(false)}
              className="text-neutral-200 hover:text-red-400 py-2 border-b border-neutral-800/80 text-sm font-medium flex items-center justify-between"
            >
              <span>{t('nav.about')}</span>
              <span className="text-xs text-neutral-500">→</span>
            </a>
            <a
              href="#showcase"
              onClick={() => setMobileMenuOpen(false)}
              className="text-neutral-200 hover:text-red-400 py-2 border-b border-neutral-800/80 text-sm font-medium flex items-center justify-between"
            >
              <span>{t('nav.portfolio')}</span>
              <span className="text-xs text-neutral-500">→</span>
            </a>
            <a
              href="#reviews"
              onClick={() => setMobileMenuOpen(false)}
              className="text-neutral-200 hover:text-red-400 py-2 border-b border-neutral-800/80 text-sm font-medium flex items-center justify-between"
            >
              <span>{t('nav.reviews')}</span>
              <span className="text-xs text-neutral-500">→</span>
            </a>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            <SocialCometBar layout="row" size="sm" className="justify-center py-2" />

            <button
              onClick={toggleLang}
              className="w-full h-10 rounded-xl font-bold text-xs text-white bg-neutral-900 border border-neutral-800 flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Globe className="w-4 h-4 text-red-400" />
              <span>{lang === 'ar' ? 'Switch to English' : 'التحويل للغة العربية'}</span>
            </button>

            {isAdminLoggedIn ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdminDashboard();
                }}
                className="w-full h-10 rounded-xl font-bold text-xs text-red-400 bg-red-950/80 border border-red-800 flex items-center justify-center gap-2 shadow-sm"
              >
                <ShieldCheck className="w-4 h-4 text-red-400" />
                <span>{t('nav.adminDashboard')}</span>
              </button>
            ) : isUserLoggedIn ? (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (onOpenUserProfile) onOpenUserProfile();
                  }}
                  className="flex-1 h-10 rounded-xl font-bold text-xs text-white bg-neutral-900 border border-neutral-800 flex items-center justify-center gap-2 shadow-sm"
                >
                  <User className="w-4 h-4 text-emerald-400" />
                  <span className="truncate">{userName || t('nav.myAccount')}</span>
                </button>
                {onLogout && (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLogout();
                    }}
                    className="h-10 px-4 rounded-xl font-bold text-xs text-red-400 bg-red-950/50 border border-red-900/60 flex items-center justify-center"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdminLogin();
                }}
                className="w-full h-10 rounded-xl font-bold text-xs text-white bg-neutral-900 border border-neutral-800 flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <Lock className="w-4 h-4 text-red-400" />
                <span>{t('nav.signIn')}</span>
              </button>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenStartModal();
              }}
              className="w-full h-11 rounded-xl font-extrabold uppercase text-xs tracking-wider text-white bg-gradient-to-r from-red-600 to-red-700 shadow-lg flex items-center justify-center gap-2"
            >
              <Rocket className="w-4 h-4" />
              <span>{t('nav.startNow')}</span>
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenConsultationModal();
              }}
              className="w-full h-10 rounded-xl font-bold text-xs text-neutral-200 bg-neutral-900 border border-red-500/40 flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4 text-red-400" />
              <span>{t('nav.consultation')}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};


