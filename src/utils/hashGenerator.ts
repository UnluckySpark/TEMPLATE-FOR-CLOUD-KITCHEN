/**
 * Hash Generator Utility
 * Uses SHA-256 for content hashing (cache invalidation)
 */

/**
 * Generate SHA-256 hash of data
 * Used for cache invalidation - comparing data changes
 * @param data - Any serializable data
 * @returns Hex string hash
 */
export async function generateHash(data: unknown): Promise<string> {
  try {
    // Convert data to JSON string
    const jsonString = JSON.stringify(data)

    // Encode as UTF-8
    const encoded = new TextEncoder().encode(jsonString)

    // Generate SHA-256 hash
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded)

    // Convert to hex string
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

    return hashHex
  } catch (error) {
    console.error('Hash generation failed:', error)
    throw new Error('Failed to generate hash')
  }
}

/**
 * Generate hash from string directly
 * @param text - String to hash
 * @returns Hex string hash
 */
export async function generateHashFromString(text: string): Promise<string> {
  try {
    const encoded = new TextEncoder().encode(text)
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
    return hashHex
  } catch (error) {
    console.error('Hash generation failed:', error)
    throw new Error('Failed to generate hash from string')
  }
}

/**
 * Compare two hashes
 * @param hash1 - First hash
 * @param hash2 - Second hash
 * @returns True if hashes match
 */
export function compareHashes(hash1: string, hash2: string): boolean {
  return hash1 === hash2
}
