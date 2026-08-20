import React from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, X, LogIn, LogOut } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface AccessDeniedModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAdminLogin: () => void;
  onLogout: () => void;
  userEmailOrName?: string;
}

export const AccessDeniedModal: React.FC<AccessDeniedModalProps> = ({
  isOpen,
  onClose,
  onOpenAdminLogin,
  onLogout,
  userEmailOrName,
}) => {
  const { lang } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-neutral-950/90 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md bg-neutral-900 border border-red-700/60 rounded-3xl p-6 sm:p-8 shadow-2xl text-white overflow-hidden text-center"
      >
        {/* Top Glow bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 via-pink-500 to-red-600" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 rtl:right-auto rtl:left-4 p-2 rounded-full bg-neutral-950/60 text-neutral-400 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-950/90 border border-red-600/60 flex items-center justify-center text-red-400 shadow-xl shadow-red-950/50">
          <ShieldAlert className="w-9 h-9 text-red-500 animate-pulse" />
        </div>

        <span className="inline-block px-3 py-1 mb-2 rounded-full bg-red-950/80 border border-red-800 text-red-400 text-[11px] font-bold uppercase tracking-wider">
          {lang === 'ar' ? 'صلاحيات غير كافية' : 'Access Restricted'}
        </span>

        <h3 className="text-xl font-extrabold text-white mb-2">
          {lang === 'ar' ? 'لوحة التحكم للمسؤولين فقط' : 'Admin Dashboard is Restricted'}
        </h3>

        <p className="text-xs text-neutral-300 leading-relaxed mb-6">
          {lang === 'ar' ? (
            <>
              أنت مسجل الدخول حالياً بحساب: <strong className="text-white font-mono">{userEmailOrName || 'User'}</strong>
              <br />
              هذا الحساب ليس لديه صلاحيات المسؤول (Admin). لوحة التحكم مخصصة فقط لمدراء المنظومة وفريق العمل المصرح لهم.
            </>
          ) : (
            <>
              You are currently logged in as: <strong className="text-white font-mono">{userEmailOrName || 'User'}</strong>
              <br />
              This account does not have administrator privileges. The Admin Dashboard is restricted to verified administrators and team members only.
            </>
          )}
        </p>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={() => {
              onClose();
              onOpenAdminLogin();
            }}
            className="flex-1 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 cursor-pointer transition-all"
          >
            <LogIn className="w-4 h-4" />
            <span>{lang === 'ar' ? 'الدخول بحساب أدمن' : 'Sign in with Admin'}</span>
          </button>

          <button
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="py-3 px-4 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
