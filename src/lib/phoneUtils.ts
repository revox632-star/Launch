/**
 * Reusable Phone Normalization & WhatsApp Utility for LAUNCH Agency
 * Handles international phone formats, stripping formatting artifacts,
 * and robust Egyptian phone normalization (010, 011, 012, 015 -> 201...).
 */

export function normalizePhoneNumberForWhatsApp(phone?: string | null): string | null {
  if (!phone || typeof phone !== 'string') return null;

  // Trim and remove common formatting characters (spaces, dashes, parens, dots, slashes)
  let cleaned = phone.trim().replace(/[\s\-\(\)\.\/\\]/g, '');

  if (!cleaned) return null;

  // Handle leading "+" or "00"
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  } else if (cleaned.startsWith('00')) {
    cleaned = cleaned.substring(2);
  }

  // Remove any remaining non-digit characters
  cleaned = cleaned.replace(/\D/g, '');

  if (!cleaned) return null;

  // Egyptian phone number normalization:
  // e.g. 01012345678, 01112345678, 01212345678, 01512345678 (11 digits starting with 01)
  if (/^01[0125]\d{8}$/.test(cleaned)) {
    cleaned = '20' + cleaned.substring(1);
  }
  // e.g. 1012345678 (10 digits without leading 0 for Egypt)
  else if (/^1[0125]\d{8}$/.test(cleaned)) {
    cleaned = '20' + cleaned;
  }
  // If already starts with 2001... or 201...
  else if (cleaned.startsWith('2001') && cleaned.length === 13) {
    cleaned = '20' + cleaned.substring(3);
  }

  // Final length sanity check (international numbers: 8 to 18 digits)
  if (cleaned.length < 8 || cleaned.length > 18) {
    return null;
  }

  return cleaned;
}

/**
 * Returns formatted phone number in standard E.164 international format (+201012345678)
 * for Firebase Phone Auth and SMS OTP verification.
 */
export function formatToE164(phone?: string | null): string | null {
  const normalized = normalizePhoneNumberForWhatsApp(phone);
  if (!normalized) return null;
  return `+${normalized}`;
}

/**
 * Validates if the phone number can be converted to a valid E.164 format.
 */
export function isValidE164(phone?: string | null): boolean {
  return formatToE164(phone) !== null;
}

/**
 * Returns the direct WhatsApp URL or null if invalid
 */
export function getWhatsAppUrl(phone?: string | null, message?: string): string | null {
  const normalized = normalizePhoneNumberForWhatsApp(phone);
  if (!normalized) return null;

  const baseUrl = `https://wa.me/${normalized}`;
  if (message && message.trim()) {
    return `${baseUrl}?text=${encodeURIComponent(message.trim())}`;
  }
  return baseUrl;
}

/**
 * Format phone for clear visual presentation
 */
export function formatPhoneDisplay(phone?: string | null): string {
  if (!phone) return '';
  return phone.trim();
}
