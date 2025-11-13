/**
 * Extract the origin from request headers and environment variables.
 *
 * This function prioritizes X-Forwarded-* headers when AUTH_TRUST_HOST or
 * platform-specific environment variables (VERCEL, CF_PAGES) are set.
 * https://authjs.dev/getting-started/deployment#auth_trust_host
 *
 * @param forwardedHost - The value of X-Forwarded-Host or Host header
 * @param protocol - The value of X-Forwarded-Proto header
 * @returns The detected origin URL string, or undefined to use the default
 */
export function detectOrigin(
  forwardedHost: string | undefined,
  protocol: string | undefined
): string | undefined {
  // If AUTH_URL is set, always use it (highest priority)
  if (process.env.AUTH_URL) {
    return process.env.AUTH_URL
  }

  // If we detect a trusted environment, use the forwarded headers
  if (
    process.env.VERCEL ||
    process.env.CF_PAGES ||
    process.env.AUTH_TRUST_HOST
  ) {
    if (forwardedHost?.trim()) {
      const detectedProtocol = protocol === "http" ? "http" : "https"
      return `${detectedProtocol}://${forwardedHost}`
    }
  }

  // Fall back to undefined (will use request URL as-is)
  return undefined
}
