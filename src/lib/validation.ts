/**
 * Shared validation primitives. Kept tiny on purpose — the patterns here are
 * the client-side first line only; the backend re-validates everything.
 */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmailValid(email: string): boolean {
  return EMAIL_PATTERN.test(email);
}
