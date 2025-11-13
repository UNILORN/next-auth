import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { detectOrigin } from "../src/lib/utils/detect-origin.js"

describe("detectOrigin", () => {
  const originalEnv = process.env

  beforeEach(() => {
    // Reset process.env before each test
    process.env = { ...originalEnv }
    delete process.env.AUTH_URL
    delete process.env.AUTH_TRUST_HOST
    delete process.env.VERCEL
    delete process.env.CF_PAGES
  })

  afterEach(() => {
    process.env = originalEnv
  })

  describe("AUTH_URL has highest priority", () => {
    it("should return AUTH_URL when set, ignoring forwarded headers", () => {
      process.env.AUTH_URL = "https://from-env.com"
      const result = detectOrigin("forwarded.com", "http")
      expect(result).toBe("https://from-env.com")
    })

    it("should return AUTH_URL even when AUTH_TRUST_HOST is set", () => {
      process.env.AUTH_URL = "https://from-env.com"
      process.env.AUTH_TRUST_HOST = "true"
      const result = detectOrigin("forwarded.com", "https")
      expect(result).toBe("https://from-env.com")
    })
  })

  describe("Trusted environments (AUTH_TRUST_HOST, VERCEL, CF_PAGES)", () => {
    it("should use forwarded headers when AUTH_TRUST_HOST is set", () => {
      process.env.AUTH_TRUST_HOST = "true"
      const result = detectOrigin("example.com", "https")
      expect(result).toBe("https://example.com")
    })

    it("should use forwarded headers when VERCEL is set", () => {
      process.env.VERCEL = "1"
      const result = detectOrigin("vercel-app.com", "https")
      expect(result).toBe("https://vercel-app.com")
    })

    it("should use forwarded headers when CF_PAGES is set", () => {
      process.env.CF_PAGES = "1"
      const result = detectOrigin("cloudflare.com", "https")
      expect(result).toBe("https://cloudflare.com")
    })

    it("should default to https when protocol is not 'http'", () => {
      process.env.AUTH_TRUST_HOST = "true"
      const result = detectOrigin("example.com", undefined)
      expect(result).toBe("https://example.com")
    })

    it("should use http when protocol is explicitly 'http'", () => {
      process.env.AUTH_TRUST_HOST = "true"
      const result = detectOrigin("example.com", "http")
      expect(result).toBe("http://example.com")
    })

    it("should return undefined when no forwardedHost is provided in trusted environment", () => {
      process.env.AUTH_TRUST_HOST = "true"
      const result = detectOrigin(undefined, "https")
      expect(result).toBeUndefined()
    })
  })

  describe("Untrusted environment (no environment variables)", () => {
    it("should return undefined when no trust indicators are set", () => {
      const result = detectOrigin("example.com", "https")
      expect(result).toBeUndefined()
    })

    it("should return undefined even with forwarded headers", () => {
      const result = detectOrigin("malicious.com", "https")
      expect(result).toBeUndefined()
    })
  })

  describe("Edge cases", () => {
    it("should return undefined for empty forwardedHost", () => {
      process.env.AUTH_TRUST_HOST = "true"
      const result = detectOrigin("", "https")
      // Empty string should be treated as invalid
      expect(result).toBeUndefined()
    })

    it("should handle forwardedHost with port", () => {
      process.env.VERCEL = "1"
      const result = detectOrigin("example.com:3000", "http")
      expect(result).toBe("http://example.com:3000")
    })
  })
})
