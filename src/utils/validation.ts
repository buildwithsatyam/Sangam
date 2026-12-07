import { z } from 'zod';

// PRD B3: Free-text fields are scanned for phone numbers, emails and links
const PHONE_REGEX = /(\+?\d[\d\s\-]{7,}\d)/;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const LINK_REGEX = /(https?:\/\/|www\.|\.(com|in|org|net|io|co)\b)/i;

export function containsRestrictedContactInfo(text: string): boolean {
  return PHONE_REGEX.test(text) || EMAIL_REGEX.test(text) || LINK_REGEX.test(text);
}

export function maskRestrictedContactInfo(text: string): string {
  return text
    .replace(EMAIL_REGEX, '[email hidden]')
    .replace(LINK_REGEX, '[link hidden]')
    .replace(PHONE_REGEX, '[number hidden]');
}

// PRD B3.1: Indian mobile, 10 digits starting 6-9
export const indianMobileSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number');

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Enter a valid email address')
  .max(254);

// PRD B3.1: 2 to 60 characters, letters (English + Devanagari), spaces, dots, hyphens
export const fullNameSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(60, 'Name must be under 60 characters')
  .regex(/^[\p{L}\p{M}\s.\-]+$/u, 'Only letters, spaces, dots and hyphens allowed');

// PRD B2.2 / B3.1: Age 18 to 70
export function calculateAgeFromDob(dobStr: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dobStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dob = new Date(year, month, day);
  if (
    dob.getFullYear() !== year ||
    dob.getMonth() !== month ||
    dob.getDate() !== day
  ) {
    return null;
  }
  const today = new Date();
  let age = today.getFullYear() - year;
  const mDiff = today.getMonth() - month;
  if (mDiff < 0 || (mDiff === 0 && today.getDate() < day)) {
    age -= 1;
  }
  return age;
}

export const aboutMeSchema = z
  .string()
  .trim()
  .min(50, 'Write at least 50 characters about yourself')
  .max(1000, 'Maximum 1000 characters allowed')
  .refine((val) => !containsRestrictedContactInfo(val), {
    message: 'Phone numbers, emails and links are not allowed in profile text',
  });

export const partnerExpectationsSchema = z
  .string()
  .trim()
  .max(500, 'Maximum 500 characters allowed')
  .refine((val) => !containsRestrictedContactInfo(val), {
    message: 'Phone numbers, emails and links are not allowed',
  });

export function formatHeightCmAndFeet(cm: number): string {
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${cm} cm (${feet}'${inches}")`;
}
