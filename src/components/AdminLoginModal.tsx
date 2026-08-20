import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Lock,
  User,
  KeyRound,
  LogIn,
  UserPlus,
  AlertCircle,
  Mail,
  Phone,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import {
  auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from '../lib/firebase';
import { updateProfile } from 'firebase/auth';
import { syncUserProfile, isValidPhoneNumber } from '../lib/userProfile';
import { useLanguage } from '../context/LanguageContext';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessLogin: (userDisplayName: string) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccessLogin,
}) => {
  const { lang } = useLanguage();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Login form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Register form states
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Clear registration sensitive state
  const resetRegisterFields = () => {
    setRegName('');
    setRegEmail('');
    setRegPhone('');
    setRegPassword('');
    setRegConfirmPassword('');
  };

  // Clear login sensitive state
  const resetLoginFields = () => {
    setUsername('');
    setPassword('');
  };

  // Clear all states
  const resetAllFormState = () => {
    resetLoginFields();
    resetRegisterFields();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(false);
  };

  // Reset form whenever modal opens or closes
  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setSuccessMsg('');
      setLoading(false);
    } else {
      resetAllFormState();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    resetAllFormState();
    onClose();
  };

  const handleTabSwitch = (tab: 'login' | 'register') => {
    setActiveTab(tab);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleCustomLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!username.trim() || !password.trim()) {
      setErrorMsg(lang === 'ar' ? 'يرجى إدخال اسم المستخدم وكلمة المرور' : 'Please enter credentials');
      return;
    }

    setLoading(true);

    try {
      let emailToLogin = username.trim().toLowerCase();
      
      // Alias shortcuts for quick admin access
      if (emailToLogin === 'admin' || emailToLogin === 'pixelblaze77' || emailToLogin === 'pixel') {
        emailToLogin = 'pixelblaze77@gmail.com';
      } else if (emailToLogin === 'abdallah' || emailToLogin === 'hussein') {
        emailToLogin = 'abdallhhussein91@gmail.com';
      } else if (!emailToLogin.includes('@')) {
        emailToLogin = `${emailToLogin}@launchagency.com`;
      }

      const result = await signInWithEmailAndPassword(auth, emailToLogin, password);
      
      // Sync last login
      if (result.user) {
        try {
          await syncUserProfile(result.user, { phoneVerified: true });
        } catch (e) {
          console.warn('Sync profile on login notice:', e);
        }
      }

      resetAllFormState();
      onSuccessLogin(result.user.displayName || result.user.email || 'Admin');
      onClose();
    } catch (err: any) {
      console.error('Login error:', err);
      setPassword('');
      
      if (
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password' ||
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/invalid-email'
      ) {
        setErrorMsg(
          lang === 'ar'
            ? 'بيانات الدخول غير صحيحة. يرجى التحقق من اسم المستخدم أو البريد وكلمة المرور.'
            : 'Invalid credentials. Please verify your username/email and password.'
        );
      } else if (err.code === 'auth/too-many-requests') {
        setErrorMsg(
          lang === 'ar'
            ? 'تم حظر المحاولات مؤقتاً بسبب كثرة المحاولات الخاطئة. يرجى المحاولة بعد قليل.'
            : 'Too many attempts. Access temporarily restricted. Try again shortly.'
        );
      } else {
        setErrorMsg(
          lang === 'ar'
            ? `فشل تسجيل الدخول (${err.code || 'خطأ في الشبكة'}). يرجى المحاولة ثانية.`
            : `Login failed (${err.code || 'network error'}). Please try again.`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Validation
    if (!regName.trim()) {
      setErrorMsg(lang === 'ar' ? 'الاسم بالكامل مطلوب' : 'Full Name is required');
      return;
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setErrorMsg(lang === 'ar' ? 'يرجى إدخال بريد إلكتروني صالح' : 'Please enter a valid email address');
      return;
    }
    if (!regPhone.trim()) {
      setErrorMsg(lang === 'ar' ? 'رقم الهاتف مطلوب' : 'Phone Number is required');
      return;
    }
    if (!isValidPhoneNumber(regPhone)) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى إدخال رقم هاتف صحيح (مثال: 01012345678 أو +201012345678).'
          : 'Please enter a valid phone number (e.g., 01012345678 or +201012345678).'
      );
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg(
        lang === 'ar'
          ? 'كلمة المرور يجب ألا تقل عن 6 أحرف أو أرقام'
          : 'Password must be at least 6 characters'
      );
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMsg(
        lang === 'ar'
          ? 'كلمتا المرور غير متطابقتين، يرجى التأكد وإعادة الإدخال'
          : 'Passwords do not match. Please re-enter.'
      );
      return;
    }

    setLoading(true);

    try {
      const userCred = await createUserWithEmailAndPassword(auth, regEmail.trim().toLowerCase(), regPassword.trim());
      if (userCred.user && regName.trim()) {
        try {
          await updateProfile(userCred.user, { displayName: regName.trim() });
        } catch (e) {
          // non-blocking
        }
      }

      // Initialize users/{uid} document in Firestore safely
      try {
        await syncUserProfile(userCred.user, {
          name: regName.trim(),
          phone: regPhone.trim(),
          phoneVerified: true,
          provider: 'password',
        });
      } catch (profileErr) {
        console.warn('Non-blocking profile sync on register notice:', profileErr);
      }

      const displayName = regName.trim() || userCred.user.email || 'New User';
      resetAllFormState();
      onSuccessLogin(displayName);
      onClose();
    } catch (err: any) {
      console.error('Registration error:', err);
      setRegPassword('');
      setRegConfirmPassword('');

      if (err.code === 'auth/email-already-in-use') {
        setErrorMsg(
          lang === 'ar'
            ? 'هذا البريد الإلكتروني مسجل بالفعل. يرجى الضغط على تبويب "تسجيل الدخول" بالأعلى.'
            : 'This email address is already registered. Please click "Sign In" above.'
        );
      } else {
        setErrorMsg(
          lang === 'ar'
            ? `حدث خطأ أثناء إنشاء الحساب (${err.code || 'تحقق من البيانات'}).`
            : `Error creating account (${err.code || 'please verify details'}).`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="relative w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8 text-white shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto"
      >
        {/* Decorative Top Gradient Line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 via-red-500 to-red-600" />

        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 left-4 rtl:left-auto rtl:right-4 p-2 rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors cursor-pointer"
          title={lang === 'ar' ? 'إغلاق' : 'Close'}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6 mt-1">
          <div className="w-12 h-12 rounded-2xl bg-red-600/10 border border-red-500/20 text-red-500 flex items-center justify-center mx-auto mb-3 shadow-inner">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold tracking-tight">
            {activeTab === 'login'
              ? (lang === 'ar' ? 'تسجيل الدخول' : 'Account Sign In')
              : (lang === 'ar' ? 'إنشاء حساب جديد' : 'Create New Account')}
          </h3>
          <p className="text-xs text-neutral-400 mt-1">
            {activeTab === 'login'
              ? (lang === 'ar' ? 'سجّل الدخول للوصول إلى لوحة التحكم وخدماتك' : 'Sign in to access your portal & agency suite')
              : (lang === 'ar' ? 'انضم إلى عملاء وشركاء منصة LAUNCH' : 'Join LAUNCH platform clients and partners')}
          </p>
        </div>

        {/* Tab Switcher (Login vs Register) */}
        <div className="flex p-1 bg-neutral-950 rounded-xl border border-neutral-800 mb-6">
          <button
            type="button"
            onClick={() => handleTabSwitch('login')}
            className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'login'
                ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch('register')}
            className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'register'
                ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'حساب جديد' : 'New Account'}</span>
          </button>
        </div>

        {/* Alerts & Messages */}
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{errorMsg}</span>
          </motion.div>
        )}

        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </motion.div>
        )}

        {/* TAB 1: LOGIN FORM */}
        {activeTab === 'login' ? (
          <form onSubmit={handleCustomLogin} className="space-y-4" autoComplete="on">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-red-400" />
                <span>{lang === 'ar' ? 'اسم المستخدم أو البريد الإلكتروني' : 'Username or Email'}</span>
              </label>
              <input
                type="text"
                name="username"
                id="login-username"
                autoComplete="email"
                required
                placeholder={lang === 'ar' ? 'username@example.com' : 'username@example.com'}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-red-400" />
                <span>{lang === 'ar' ? 'كلمة المرور' : 'Password'}</span>
              </label>
              <input
                type="password"
                name="password"
                id="login-password"
                autoComplete="current-password"
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500 font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 via-red-500 to-red-700 hover:from-red-500 hover:to-red-600 font-extrabold text-sm text-white uppercase tracking-wider shadow-lg shadow-red-600/30 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-75 transition-all mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>{lang === 'ar' ? 'جاري التحقق وتأكيد الدخول...' : 'Signing In...'}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}</span>
                </>
              )}
            </button>
          </form>
        ) : (
          /* TAB 2: REGISTER FORM (NAME, EMAIL, PHONE, PASSWORD) */
          <form onSubmit={handleRegister} className="space-y-3.5" autoComplete="on">
            {/* 1. Full Name */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-red-400" />
                <span>{lang === 'ar' ? 'الاسم بالكامل' : 'Full Name'}</span>
              </label>
              <input
                type="text"
                name="name"
                id="reg-fullname"
                autoComplete="name"
                required
                placeholder={lang === 'ar' ? 'محمد علي' : 'John Doe'}
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500"
              />
            </div>

            {/* 2. Email */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-red-400" />
                <span>{lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}</span>
              </label>
              <input
                type="email"
                name="email"
                id="reg-email"
                autoComplete="email"
                required
                placeholder="name@example.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500 font-mono"
              />
            </div>

            {/* 3. Phone */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-red-400" />
                <span>{lang === 'ar' ? 'رقم الهاتف' : 'Phone Number'}</span>
              </label>
              <input
                type="tel"
                name="tel"
                id="reg-phone"
                autoComplete="tel"
                required
                placeholder={lang === 'ar' ? '01012345678 أو +20...' : '01012345678 or +20...'}
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500 font-mono"
              />
            </div>

            {/* 4. Password */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-red-400" />
                <span>{lang === 'ar' ? 'كلمة المرور' : 'Password'}</span>
              </label>
              <input
                type="password"
                name="password"
                id="reg-password"
                autoComplete="new-password"
                required
                placeholder="••••••••••••"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500 font-mono"
              />
            </div>

            {/* 5. Confirm Password */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-red-400" />
                <span>{lang === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}</span>
              </label>
              <input
                type="password"
                name="confirm-password"
                id="reg-confirm-password"
                autoComplete="new-password"
                required
                placeholder="••••••••••••"
                value={regConfirmPassword}
                onChange={(e) => setRegConfirmPassword(e.target.value)}
                className="w-full p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-sm focus:outline-none focus:border-red-500 font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 via-red-500 to-red-700 hover:from-red-500 hover:to-red-600 font-extrabold text-sm text-white uppercase tracking-wider shadow-lg shadow-red-600/30 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-75 transition-all mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>{lang === 'ar' ? 'جاري إنشاء الحساب والتجهيز...' : 'Creating Account...'}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'إنشاء الحساب' : 'Create Account'}</span>
                </>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};
