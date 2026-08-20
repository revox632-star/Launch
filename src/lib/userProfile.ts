import {
  db,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from './firebase';
import { User } from 'firebase/auth';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  phoneVerified?: boolean;
  photoURL?: string;
  provider: 'password' | 'google' | 'phone';
  role: 'user' | 'admin' | 'editor' | 'leads_manager';
  status: 'active' | 'suspended';
  createdAt: any;
  updatedAt: any;
  lastLoginAt: any;
}

/**
 * Creates or synchronizes a user's profile document in Firestore (`users/{uid}`).
 * Never stores passwords or sensitive security credentials.
 */
export async function syncUserProfile(
  user: User,
  extraData?: {
    name?: string;
    phone?: string;
    phoneVerified?: boolean;
    provider?: 'password' | 'google' | 'phone';
  }
): Promise<UserProfile> {
  const userRef = doc(db, 'users', user.uid);
  const snap = await getDoc(userRef);

  const providerType =
    extraData?.provider ||
    (user.providerData[0]?.providerId.includes('google')
      ? 'google'
      : user.providerData[0]?.providerId.includes('phone')
      ? 'phone'
      : 'password');

  const isAdminEmail =
    user.email &&
    ['pixelblaze77@gmail.com', 'abdallhhussein91@gmail.com'].includes(user.email.toLowerCase());

  const hasPhoneVerified = Boolean(user.phoneNumber || extraData?.phoneVerified);
  const effectivePhone = extraData?.phone?.trim() || user.phoneNumber || '';

  if (snap.exists()) {
    const existing = snap.data() as UserProfile;
    const updates: Partial<UserProfile> = {
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (isAdminEmail && existing.role !== 'admin') {
      updates.role = 'admin';
    }

    if (effectivePhone && (!existing.phone || existing.phone.trim() === '' || extraData?.phone)) {
      updates.phone = effectivePhone;
    }
    if (hasPhoneVerified && !existing.phoneVerified) {
      updates.phoneVerified = true;
    } else if (extraData?.phoneVerified !== undefined) {
      updates.phoneVerified = extraData.phoneVerified;
    }
    if (extraData?.name && (!existing.name || existing.name.trim() === '')) {
      updates.name = extraData.name.trim();
    }
    if (user.photoURL && !existing.photoURL) {
      updates.photoURL = user.photoURL;
    }

    await updateDoc(userRef, updates);
    return {
      ...existing,
      ...updates,
      uid: user.uid,
    };
  } else {
    // New User Profile creation
    const newProfile: UserProfile = {
      uid: user.uid,
      name: extraData?.name?.trim() || user.displayName || user.email?.split('@')[0] || 'User',
      email: user.email ? user.email.toLowerCase() : '',
      phone: effectivePhone,
      phoneVerified: hasPhoneVerified,
      photoURL: user.photoURL || '',
      provider: providerType,
      role: isAdminEmail ? 'admin' : 'user',
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    };

    await setDoc(userRef, newProfile);
    return newProfile;
  }
}

/**
 * Validates reasonable phone number formats, specifically supporting Egyptian standards.
 * e.g. +201012345678, 01012345678, 011, 012, 015, or general international.
 */
export function isValidPhoneNumber(phone: string): boolean {
  if (!phone) return false;
  const cleaned = phone.replace(/[\s\-\(\)\.]/g, '');
  // Must have between 8 and 18 digits/plus
  return cleaned.length >= 8 && cleaned.length <= 18 && /^(\+)?[0-9]{8,18}$/.test(cleaned);
}

/**
 * Checks if a user's phone number is verified via Firebase Auth or Firestore profile.
 */
export async function getUserPhoneVerificationStatus(
  user?: User | null
): Promise<{ isVerified: boolean; phone: string }> {
  if (!user) {
    return { isVerified: false, phone: '' };
  }

  // 1. Direct Firebase Auth phone credential
  if (user.phoneNumber) {
    return { isVerified: true, phone: user.phoneNumber };
  }

  // 2. Check Firestore profile
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      if (data.phoneVerified && data.phone) {
        return { isVerified: true, phone: data.phone };
      }
      return { isVerified: false, phone: data.phone || '' };
    }
  } catch (e) {
    console.warn('Error fetching user phone status:', e);
  }

  return { isVerified: false, phone: '' };
}
