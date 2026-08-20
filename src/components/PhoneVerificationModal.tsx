import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  X,
  Phone,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
} from 'lucide-react';
import { ConfirmationResult } from 'firebase/auth';
import {
  setupRecaptcha,
  cleanupRecaptcha,
  sendPhoneVerificationCode,
  verifyAndConfirmPhoneOTP,
  getPhoneAuthErrorMessage,
} from '../lib/phoneAuth';
import { formatToE164, isValidE164 } from '../lib/phoneUtils';

interface PhoneVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (formattedPhone: string) => void;
  onSuccessVerified?: (formattedPhone: string) => void;
  initialPhone?: string;
  lang?: 'ar' | 'en';
  purpose?: 'registration' | 'register' | 'start_now' | 'book_consultation' | 'consultation' | 'general' | 'profile';
  autoSendOnOpen?: boolean;
}

export const PhoneVerificationModal: React.FC<PhoneVerificationModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onSuccessVerified,
  initialPhone = '',
  lang = 'ar',
  purpose = 'general',
  autoSendOnOpen = false,
}) => {
  // Step flow: 'phone_input' -> 'otp_input' -> 'success'
  const [step, setStep] = useState<'phone_input' | 'otp_input' | 'success'>('phone_input');
  
  // Phone inputs
  const [phoneNumber, setPhoneNumber] = useState(initialPhone);
  const [formattedNumber, setFormattedNumber] = useState('');
  
  // 6-digit OTP state (user typed digits only)
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Firebase Phone Auth ConfirmationResult
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [countdown, setCountdown] = useState(0);

  const timerRef = useRef<any>(null);
  const hasAutoSentRef = useRef(false);

  // Initialize state when modal opens
  useEffect(() => {
    if (isOpen) {
      setPhoneNumber(initialPhone || '');
      setFormattedNumber(formatToE164(initialPhone) || '');
      setOtpDigits(['', '', '', '', '', '']);
      setErrorMsg('');
      setSuccessMsg('');
      setStep('phone_input');
      setLoading(false);
      hasAutoSentRef.current = false;

      if (autoSendOnOpen && initialPhone && isValidE164(formatToE164(initialPhone))) {
        setTimeout(() => {
          if (!hasAutoSentRef.current) {
            hasAutoSentRef.current = true;
            handleSendCode();
          }
        }, 150);
      }
    } else {
      cleanupRecaptcha();
      if (timerRef.current) clearTimeout(timerRef.current);
    }
  }, [isOpen, initialPhone]);

  // Countdown timer for Resend
  useEffect(() => {
    if (countdown > 0) {
      timerRef.current = setTimeout(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [countdown]);

  if (!isOpen) return null;

  // Send real SMS OTP via Firebase Authentication
  const handleSendCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const targetE164 = formatToE164(phoneNumber);
    if (!targetE164) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى إدخال رقم هاتف صحيح (مثال: 01012345678 أو +201012345678).'
          : 'Please enter a valid phone number (e.g., 01012345678 or +201012345678).'
      );
      return;
    }

    setLoading(true);

    try {
      // Set up Firebase reCAPTCHA verifier
      const recaptchaVerifier = setupRecaptcha('phone-recaptcha-verifier-container', 'invisible', () => {
        setErrorMsg(
          lang === 'ar'
            ? 'انتهت صلاحية التحقق الأمني. يرجى المحاولة مرة أخرى.'
            : 'Security check expired. Please try again.'
        );
      });

      const { confirmationResult: result, formattedPhone } = await sendPhoneVerificationCode(
        targetE164,
        recaptchaVerifier
      );

      setConfirmationResult(result);
      setFormattedNumber(formattedPhone);
      setStep('otp_input');
      setCountdown(60); // 60-second cooldown
      setSuccessMsg(
        lang === 'ar'
          ? 'تم إرسال رمز التحقق إلى رقم هاتفك'
          : 'A verification code has been sent to your phone'
      );

      // Focus first OTP input box
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 300);
    } catch (err: any) {
      console.error('Firebase Phone Auth send error:', err);
      cleanupRecaptcha();
      setErrorMsg(getPhoneAuthErrorMessage(err, lang));
    } finally {
      setLoading(false);
    }
  };

  // Handle Resend SMS
  const handleResendCode = async () => {
    if (countdown > 0 || loading) return;
    await handleSendCode();
    setSuccessMsg(
      lang === 'ar'
        ? 'تم إرسال رمز تحقق جديد إلى رقم هاتفك'
        : 'A new verification code has been sent to your phone'
    );
  };

  // OTP Input box change handler
  const handleOtpChange = (index: number, value: string) => {
    const cleanVal = value.replace(/\D/g, '');
    if (!cleanVal && value !== '') return;

    const newDigits = [...otpDigits];

    if (cleanVal.length > 1) {
      // Handle paste of full 6-digit code
      const pasted = cleanVal.slice(0, 6).split('');
      for (let i = 0; i < 6; i++) {
        newDigits[i] = pasted[i] || '';
      }
      setOtpDigits(newDigits);
      const nextIndex = Math.min(pasted.length, 5);
      otpInputRefs.current[nextIndex]?.focus();

      if (pasted.length === 6) {
        submitOtp(newDigits.join(''));
      }
      return;
    }

    newDigits[index] = cleanVal;
    setOtpDigits(newDigits);

    // Auto-advance to next box
    if (cleanVal && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }

    // Auto-submit if all 6 digits filled
    if (cleanVal && index === 5 && newDigits.every((d) => d !== '')) {
      submitOtp(newDigits.join(''));
    }
  };

  // OTP Input box backspace navigation
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  // Submit OTP to Firebase for verification
  const submitOtp = async (codeToVerify: string) => {
    if (!confirmationResult) {
      setErrorMsg(
        lang === 'ar'
          ? 'انتهت صلاحية جلسة التحقق. يرجى طلب رمز جديد.'
          : 'Verification session expired. Please request a new code.'
      );
      return;
    }

    setErrorMsg('');
    setLoading(true);

    try {
      await verifyAndConfirmPhoneOTP(confirmationResult, codeToVerify, formattedNumber);

      setStep('success');
      setSuccessMsg(
        lang === 'ar'
          ? 'تم تأكيد رقم الهاتف بنجاح'
          : 'Phone number verified successfully'
      );

      // Trigger success callback after feedback animation
      setTimeout(() => {
        if (onSuccess) onSuccess(formattedNumber);
        if (onSuccessVerified) onSuccessVerified(formattedNumber);
        onClose();
      }, 1200);
    } catch (err: any) {
      console.error('Firebase Phone Auth verify error:', err);
      setErrorMsg(getPhoneAuthErrorMessage(err, lang));
      setOtpDigits(['', '', '', '', '', '']);
      otpInputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleManualVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = otpDigits.join('');
    if (fullCode.length !== 6) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى إدخال جميع أرقام رمز التحقق الستة.'
          : 'Please enter all 6 digits of the verification code.'
      );
      return;
    }
    submitOtp(fullCode);
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Invisible reCAPTCHA container for Firebase */}
      <div id="phone-recaptcha-verifier-container" className="hidden"></div>

      <div className="relative w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-red-950/20 overflow-hidden text-neutral-100">
        {/* Accent Glow Header */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-48 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="absolute top-5 left-5 rtl:left-auto rtl:right-5 p-2 rounded-full text-neutral-400 hover:text-white hover:bg-neutral-800/80 transition-colors disabled:opacity-50 cursor-pointer z-10"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6 pt-2">
          <div className="inline-flex p-3 rounded-2xl bg-gradient-to-br from-red-600/20 to-neutral-800 border border-red-500/30 text-red-500 mb-3 shadow-inner">
            <ShieldCheck className="w-7 h-7" />
          </div>

          <h2 className="text-xl font-bold text-white tracking-tight">
            {lang === 'ar' ? 'تأكيد رقم الهاتف' : 'Verify Phone Number'}
          </h2>

          <p className="text-xs text-neutral-400 mt-1 max-w-xs mx-auto">
            {step === 'phone_input' &&
              (lang === 'ar'
                ? 'سيتم إرسال رمز التحقق في رسالة نصية SMS للتأكد من ملكية الرقم.'
                : 'A verification SMS will be sent to confirm your phone ownership.')}
            {step === 'otp_input' &&
              (lang === 'ar'
                ? `تم إرسال رمز التحقق إلى رقم هاتفك (${formattedNumber})`
                : `A verification code has been sent to your phone (${formattedNumber})`)}
            {step === 'success' &&
              (lang === 'ar' ? 'تم توثيق وتأكيد الهاتف بنجاح!' : 'Phone verified successfully!')}
          </p>
        </div>

        {/* Status Alerts */}
        {errorMsg && (
          <div className="mb-5 p-3 rounded-xl bg-red-950/60 border border-red-800/80 text-red-300 text-xs flex items-start gap-2.5 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
            <span className="leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 p-3 rounded-xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 text-xs flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
            <span className="leading-relaxed">{successMsg}</span>
          </div>
        )}

        {/* STEP 1: PHONE INPUT */}
        {step === 'phone_input' && (
          <form onSubmit={handleSendCode} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-2">
                {lang === 'ar' ? 'رقم الهاتف (WhatsApp / SMS):' : 'Phone Number (SMS):'}
              </label>
              <div className="relative">
                <input
                  type="tel"
                  dir="ltr"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="01012345678"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-neutral-950 border border-neutral-700 text-white placeholder-neutral-500 text-sm focus:border-red-500 focus:outline-none transition-colors"
                />
                <Phone className="w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2" />
              </div>
              <p className="text-[11px] text-neutral-500 mt-1.5">
                {lang === 'ar'
                  ? 'الصيغ المدعومة: 01012345678 أو +201012345678'
                  : 'Supported formats: 01012345678 or +201012345678'}
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || !phoneNumber.trim()}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 font-extrabold text-sm text-white shadow-lg shadow-red-600/30 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>{lang === 'ar' ? 'جاري إرسال رمز التحقق...' : 'Sending verification SMS...'}</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'إرسال رمز التحقق عبر SMS' : 'Send SMS Verification Code'}</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: 6-DIGIT OTP INPUT */}
        {step === 'otp_input' && (
          <form onSubmit={handleManualVerifySubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-3 text-center">
                {lang === 'ar' ? 'أدخل الرمز المكون من 6 أرقام:' : 'Enter the 6-digit verification code:'}
              </label>

              {/* 6 Digit Individual Inputs: [ _ ] [ _ ] [ _ ] [ _ ] [ _ ] [ _ ] */}
              <div className="flex items-center justify-center gap-2 sm:gap-2.5" dir="ltr">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => { otpInputRefs.current[idx] = el; }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-10 sm:w-12 h-12 sm:h-14 text-center text-xl sm:text-2xl font-bold rounded-xl bg-neutral-950 border border-neutral-700 text-white focus:border-red-500 focus:outline-none transition-colors"
                  />
                ))}
              </div>
            </div>

            {/* Resend & Change Phone Action Bar */}
            <div className="flex items-center justify-between text-xs pt-1 border-t border-neutral-800/80">
              <button
                type="button"
                onClick={() => {
                  setStep('phone_input');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                {lang === 'ar' ? 'تغيير رقم الهاتف' : 'Change Phone Number'}
              </button>

              <div className="flex items-center gap-1.5">
                <span className="text-neutral-500">
                  {lang === 'ar' ? 'لم يصلك الرمز؟' : "Didn't receive the code?"}
                </span>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={countdown > 0 || loading}
                  className={`flex items-center gap-1 font-semibold transition-colors cursor-pointer ${
                    countdown > 0
                      ? 'text-neutral-500 cursor-not-allowed'
                      : 'text-red-400 hover:text-red-300'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    {countdown > 0
                      ? `${countdown}s`
                      : (lang === 'ar' ? 'إعادة إرسال' : 'Resend')}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || otpDigits.some((d) => d === '')}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 font-extrabold text-sm text-white shadow-lg shadow-emerald-600/30 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>{lang === 'ar' ? 'جاري التحقق من الرمز...' : 'Verifying OTP...'}</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'تأكيد رقم الهاتف' : 'Verify Phone Number'}</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 3: SUCCESS CONFIRMATION */}
        {step === 'success' && (
          <div className="py-6 text-center space-y-3">
            <div className="inline-flex p-4 rounded-full bg-emerald-950/60 border border-emerald-500 text-emerald-400 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold text-white">
              {lang === 'ar' ? 'تم تأكيد رقم الهاتف بنجاح' : 'Phone Verified Successfully'}
            </h3>
            <p className="text-xs text-neutral-400">
              {lang === 'ar'
                ? 'تم ربط وتوثيق رقم هاتفك بحسابك في LAUNCH'
                : 'Your phone number is now linked and verified in LAUNCH'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
