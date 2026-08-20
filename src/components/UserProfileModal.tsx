import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  User,
  Mail,
  Shield,
  LogOut,
  X,
  Rocket,
  Calendar,
  Phone,
} from 'lucide-react';
import { auth, db, doc, onSnapshot } from '../lib/firebase';
import { UserProfile } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  userEmail?: string;
  userRole?: string;
  onLogout: () => void;
  onOpenStartModal: () => void;
  onOpenConsultationModal: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  userName,
  userEmail,
  userRole = 'client',
  onLogout,
  onOpenStartModal,
  onOpenConsultationModal,
}) => {
  const { lang } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  // Subscribe to live Firestore user profile
  useEffect(() => {
    if (!isOpen) return;

    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const userRef = doc(db, 'users', currentUser.uid);
    const unsubscribe = onSnapshot(
      userRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile);
        }
      },
      (err) => {
        console.warn('Live profile fetch notice:', err);
      }
    );

    return () => unsubscribe();
  }, [isOpen]);

  if (!isOpen) return null;

  const currentPhone = profile?.phone || auth.currentUser?.phoneNumber || '';
  const displayName = profile?.name || userName || auth.currentUser?.displayName || 'Client';
  const displayEmail = profile?.email || userEmail || auth.currentUser?.email || '';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-white overflow-hidden"
      >
        {/* Top Decorative Glow */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 via-emerald-500 to-red-600" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 rtl:left-auto rtl:right-4 p-2 rounded-full bg-neutral-950/60 text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          title={lang === 'ar' ? 'إغلاق' : 'Close'}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header & Avatar */}
        <div className="text-center mb-5">
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-red-600/20 to-neutral-800 border border-neutral-700 flex items-center justify-center text-red-400 shadow-xl font-bold text-2xl">
            {(displayName || 'U')[0].toUpperCase()}
          </div>
          <h3 className="text-xl font-extrabold text-white">{displayName}</h3>
          {displayEmail && (
            <p className="text-xs text-neutral-400 mt-1 flex items-center justify-center gap-1.5 font-mono">
              <Mail className="w-3.5 h-3.5 text-neutral-500" />
              <span>{displayEmail}</span>
            </p>
          )}
        </div>

        {/* User Details */}
        <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800/80 space-y-3 mb-5">
          {/* Account Type */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-400">{lang === 'ar' ? 'نوع الحساب:' : 'Account Role:'}</span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-950/80 text-red-400 border border-red-800/60 font-bold uppercase text-[10px]">
              <Shield className="w-3 h-3" />
              {profile?.role === 'admin'
                ? (lang === 'ar' ? 'مدير نظام (Admin)' : 'Admin')
                : profile?.role === 'editor'
                ? (lang === 'ar' ? 'محرر محتوى (Editor)' : 'Editor')
                : profile?.role === 'leads_manager'
                ? (lang === 'ar' ? 'مدير استفسارات' : 'Leads Mgr')
                : (lang === 'ar' ? 'عميل معتمد (Client)' : 'Client Account')}
            </span>
          </div>

          {/* Phone Row */}
          {currentPhone && (
            <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between text-xs">
              <span className="text-neutral-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-neutral-500" />
                <span>{lang === 'ar' ? 'رقم الهاتف:' : 'Phone Number:'}</span>
              </span>
              <span className="font-mono text-white font-bold">
                {currentPhone}
              </span>
            </div>
          )}
        </div>

        {/* Action CTAs */}
        <div className="space-y-2.5">
          <button
            onClick={() => {
              onClose();
              onOpenStartModal();
            }}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all"
          >
            <Rocket className="w-4 h-4" />
            <span>{lang === 'ar' ? 'طلب خدمة جديدة' : 'Start a New Project'}</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onOpenConsultationModal();
            }}
            className="w-full py-3 px-4 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-neutral-200 hover:text-white border border-neutral-800 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <Calendar className="w-4 h-4 text-red-400" />
            <span>{lang === 'ar' ? 'حجز استشارة بتوقيت القاهرة' : 'Book Consultation (Cairo Time)'}</span>
          </button>

          <button
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-transparent hover:bg-red-950/30 text-neutral-400 hover:text-red-400 border border-transparent hover:border-red-900/40 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
