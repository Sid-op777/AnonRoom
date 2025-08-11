/**
 * Generate a unique 8-character ID using lowercase letters and digits
 */
export function generateId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
  let result = ""
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/**
 * Check if room name is valid (alphanumeric, underscores, hyphens)
 */
export function isValidRoomName(name: string): boolean {
  return /^[a-zA-Z0-9_-]+$/.test(name) && name.length >= 3 && name.length <= 30
}

/**
 * Normalize room name for case-insensitive comparison
 */
export function normalizeRoomName(name: string): string {
  return name.toLowerCase().trim()
}
