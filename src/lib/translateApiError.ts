import type { TFunction } from "i18next"

/**
 * Maps a backend / framework error message to a translated, user-friendly string.
 *
 * Handled cases:
 *  1. Backend translation key (e.g. "api.messages.email_already_used") → t(key)
 *  2. Symfony / Lexik literal "Invalid credentials." (and a few other framework
 *     defaults) → mapped to a known api.messages key
 *  3. Already-translated string → returned as-is
 *  4. null/empty → fallback key (defaults to "api.messages.unexpected_error")
 *
 * Always returns a non-empty string ready to display to the user.
 */
export function translateApiError(
  t: TFunction,
  error: unknown,
  fallbackKey = "api.messages.unexpected_error",
): string {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : ""

  if (!raw) return t(fallbackKey)

  // 1. Already a translation key from our backend
  if (raw.startsWith("api.messages.")) {
    const translated = t(raw)
    // i18next returns the key itself when missing — fall back gracefully
    return translated === raw ? t(fallbackKey) : translated
  }

  // 2. Framework / library literal messages we want to humanize
  const literalMap: Record<string, string> = {
    "Invalid credentials.": "api.messages.invalid_credentials",
    "Invalid credentials": "api.messages.invalid_credentials",
    "Bad credentials.": "api.messages.invalid_credentials",
    "Bad credentials": "api.messages.invalid_credentials",
  }
  const mappedKey = literalMap[raw.trim()]
  if (mappedKey) return t(mappedKey)

  // 3. Otherwise: return raw (likely already human-readable, e.g. validation errors string)
  return raw
}
