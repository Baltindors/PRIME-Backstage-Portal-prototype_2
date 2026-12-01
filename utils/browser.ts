export const UNKNOWN_BROWSER = 'Unknown'

/** Browser family from a user agent string. Order matters: most Chromium forks also say Chrome and Safari. */
export function detectBrowser(
  userAgent: string = typeof navigator === 'undefined' ? '' : navigator.userAgent,
): string {
  if (!userAgent) return UNKNOWN_BROWSER
  if (/SamsungBrowser\//.test(userAgent)) return 'Samsung Internet'
  if (/\bEdg(?:e|A|iOS)?\//.test(userAgent)) return 'Edge'
  if (/OPR\/|OPiOS\/|\bOpera\b/.test(userAgent)) return 'Opera'
  if (/Firefox\/|FxiOS\//.test(userAgent)) return 'Firefox'
  if (/Chrome\/|CriOS\//.test(userAgent)) return 'Chrome'
  if (/Safari\//.test(userAgent)) return 'Safari'
  return UNKNOWN_BROWSER
}
