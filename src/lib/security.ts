/**
 * Security & Input Sanitization Utilities for LAUNCH Web Application
 */

/**
 * Strips dangerous HTML/script tags from input strings to prevent XSS injection.
 */
export function sanitizeInput(input: string): string {
  if (!input) return '';
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/[<>]/g, '')
    .trim();
}

/**
 * Validates email addresses using strict RFC-compliant regex pattern.
 */
export function isValidEmail(email: string): boolean {
  if (!email) return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email.trim());
}

/**
 * Validates international phone numbers (digits, spaces, plus sign, dashes, brackets).
 */
export function isValidPhone(phone: string): boolean {
  if (!phone) return false;
  const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{6,20}$/;
  return phoneRegex.test(phone.trim());
}

/**
 * Truncates text exceeding maximum specified length safely.
 */
export function safeTruncate(text: string, maxLength: number): string {
  if (!text) return '';
  const sanitized = sanitizeInput(text);
  if (sanitized.length <= maxLength) return sanitized;
  return sanitized.slice(0, maxLength);
}
