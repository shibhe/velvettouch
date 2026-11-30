/**
 * Validates that a navigation redirect URL is a strictly relative internal path
 * to prevent Open Redirect / XSS attacks (e.g. //evil.com, /\evil.com, javascript:alert(1)).
 */
export function isSafeInternalUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') {
    return false;
  }
  const trimmed = url.trim();
  if (!trimmed.startsWith('/')) {
    return false;
  }
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return false;
  }
  if (/[\r\n\t\0]/.test(trimmed)) {
    return false;
  }
  const lower = trimmed.toLowerCase();
  if (
    lower.includes('javascript:') ||
    lower.includes('data:') ||
    lower.includes('vbscript:')
  ) {
    return false;
  }
  return true;
}

export function sanitizeReturnUrl(
  url?: string | null,
  fallback = '/oln/home'
): string {
  return isSafeInternalUrl(url) ? String(url).trim() : fallback;
}
