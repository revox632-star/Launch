import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  linkWithPhoneNumber,
  ConfirmationResult,
  UserCredential,
} from 'firebase/auth';
import { auth, db, doc, updateDoc, serverTimestamp } from './firebase';
import { formatToE164 } from './phoneUtils';
import { syncUserProfile, UserProfile } from './userProfile';

// Global reference for active recaptcha verifier to avoid duplicate initializations
let globalRecaptchaVerifier: RecaptchaVerifier | null = null;

/**
 * Initializes or resets the Firebase RecaptchaVerifier for Phone OTP Authentication.
 * Supports invisible captcha with fallback to visible if needed.
 */
export function setupRecaptcha(
  containerId: string = 'recaptcha-container',
  size: 'invisible' | 'normal' = 'invisible',
  onExpired?: () => void
): RecaptchaVerifier {
  // Clear any existing verifier widget safely
  cleanupRecaptcha();

  const element = document.getElementById(containerId);
  if (!element) {
    throw new Error(`reCAPTCHA container element with id "${containerId}" not found in DOM.`);
  }

  // Clear container DOM contents
  element.innerHTML = '';

  const verifier = new RecaptchaVerifier(auth, containerId, {
    size: size,
    callback: () => {
      // reCAPTCHA solved - will proceed with Firebase Phone Auth
    },
    'expired-callback': () => {
      if (onExpired) onExpired();
    },
  });

  globalRecaptchaVerifier = verifier;
  return verifier;
}

/**
 * Clean up active recaptcha verifier and reset widget
 */
export function cleanupRecaptcha() {
  if (globalRecaptchaVerifier) {
    try {
      globalRecaptchaVerifier.clear();
    } catch {
      // ignore teardown errors
    }
    globalRecaptchaVerifier = null;
  }
}

/**
 * Sends a REAL SMS OTP via Firebase Authentication Phone Provider.
 * If user is already authenticated in LAUNCH, it initiates phone linking (`linkWithPhoneNumber`)
 * to prevent duplicate Firebase user records and keep the existing account unified.
 * If not authenticated, it uses `signInWithPhoneNumber`.
 */
export async function sendPhoneVerificationCode(
  rawPhone: string,
  appVerifier: RecaptchaVerifier
): Promise<{ confirmationResult: ConfirmationResult; formattedPhone: string }> {
  const formattedPhone = formatToE164(rawPhone);
  if (!formattedPhone) {
    throw new Error('INVALID_PHONE_FORMAT');
  }

  const currentUser = auth.currentUser;
  let confirmationResult: ConfirmationResult;

  if (currentUser) {
    // User is already logged in: link phone to the existing user account (preserves UID)
    try {
      confirmationResult = await linkWithPhoneNumber(currentUser, formattedPhone, appVerifier);
    } catch (err: any) {
      if (err.code === 'auth/provider-already-linked') {
        // Phone is already linked to this user, send verification code
        confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
      } else {
        throw err;
      }
    }
  } else {
    // New user registration / unauthenticated session
    confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
  }

  return { confirmationResult, formattedPhone };
}

/**
 * Verifies the 6-digit OTP entered by the user through Firebase Authentication.
 * On success, updates the user profile with verified status and timestamp.
 */
export async function verifyAndConfirmPhoneOTP(
  confirmationResult: ConfirmationResult,
  otpCode: string,
  formattedPhone: string
): Promise<{ userCredential: UserCredential; profile: UserProfile | null }> {
  const trimmedCode = otpCode.trim();
  if (!trimmedCode || trimmedCode.length !== 6 || !/^\d{6}$/.test(trimmedCode)) {
    throw new Error('INVALID_OTP_FORMAT');
  }

  // Pure Firebase Authentication OTP Verification
  const userCredential = await confirmationResult.confirm(trimmedCode);
  const verifiedUser = userCredential.user;

  let updatedProfile: UserProfile | null = null;
  if (verifiedUser) {
    try {
      updatedProfile = await syncUserProfile(verifiedUser, {
        phone: formattedPhone,
        phoneVerified: true,
      });

      // Explicitly ensure phoneVerified & phoneVerifiedAt are marked on the user profile
      const userRef = doc(db, 'users', verifiedUser.uid);
      await updateDoc(userRef, {
        phone: formattedPhone,
        phoneVerified: true,
        phoneVerifiedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (profileErr) {
      console.warn('Profile sync after phone OTP notice:', profileErr);
    }
  }

  return { userCredential, profile: updatedProfile };
}

/**
 * Human-readable bilingual error messages for Firebase Phone Authentication
 */
export function getPhoneAuthErrorMessage(err: any, lang: 'ar' | 'en' = 'ar'): string {
  const code = err?.code || err?.message || '';

  if (code === 'INVALID_PHONE_FORMAT' || code === 'auth/invalid-phone-number') {
    return lang === 'ar'
      ? 'صيغة رقم الهاتف غير صحيحة. يرجى إدخال رقم هاتف صحيح (مثال: 01012345678 أو +201012345678).'
      : 'Invalid phone number format. Please enter a valid number (e.g., 01012345678 or +201012345678).';
  }

  if (code === 'INVALID_OTP_FORMAT' || code === 'auth/invalid-verification-code') {
    return lang === 'ar'
      ? 'رمز التحقق غير صحيح'
      : 'Incorrect verification code.';
  }

  if (code === 'auth/code-expired') {
    return lang === 'ar'
      ? 'انتهت صلاحية رمز التحقق، يرجى طلب رمز جديد'
      : 'Verification code has expired, please request a new one.';
  }

  if (code === 'auth/too-many-requests' || code === 'auth/quota-exceeded') {
    return lang === 'ar'
      ? 'تم تجاوز عدد المحاولات المسموح بها، يرجى المحاولة لاحقًا'
      : 'Too many attempts, please try again later.';
  }

  if (code === 'auth/credential-already-in-use') {
    return lang === 'ar'
      ? 'رقم الهاتف هذا مسجل بالفعل ومربوط بحساب آخر'
      : 'This phone number is already linked to another account.';
  }

  if (code === 'auth/captcha-check-failed' || code.includes('recaptcha')) {
    return lang === 'ar'
      ? 'فشل التحقق الأمني (reCAPTCHA). يرجى التأكد من اتصال الإنترنت وإعادة المحاولة.'
      : 'Security check (reCAPTCHA) failed. Please check your connection and try again.';
  }

  if (
    code === 'auth/billing-not-enabled' ||
    code === 'auth/operation-not-allowed' ||
    code === 'auth/network-request-failed'
  ) {
    return lang === 'ar'
      ? 'تعذر إرسال رمز التحقق، يرجى التأكد من رقم الهاتف والمحاولة مرة أخرى'
      : 'Unable to send verification code, please check your phone number and try again.';
  }

  return lang === 'ar'
    ? 'تعذر إرسال رمز التحقق، يرجى التأكد من رقم الهاتف والمحاولة مرة أخرى'
    : 'Unable to send verification code, please check your phone number and try again.';
}
