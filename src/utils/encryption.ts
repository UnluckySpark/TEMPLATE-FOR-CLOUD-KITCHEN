/**
 * Data Encryption Utility
 * Uses Web Crypto API for AES-GCM encryption
 * PBKDF2 key derivation for secure key generation
 */

class DataEncryption {
  private static key: CryptoKey | null = null
  private static initialized = false

  /**
   * Initialize encryption system
   * Derives encryption key from app secret using PBKDF2
   */
  static async init(): Promise<void> {
    if (this.initialized && this.key) {
      return
    }

    try {
      const appSecret = import.meta.env.VITE_APP_SECRET

      if (!appSecret) {
        throw new Error('VITE_APP_SECRET is not defined in environment variables')
      }

      // Import the app secret as key material
      const keyMaterial = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(appSecret),
        'PBKDF2',
        false,
        ['deriveKey']
      )

      // Derive AES-GCM key using PBKDF2
      this.key = await crypto.subtle.deriveKey(
        {
          name: 'PBKDF2',
          salt: new TextEncoder().encode('cloud-kitchen-salt-v1'), // Static salt for deterministic key
          iterations: 100000, // 100k iterations for security
          hash: 'SHA-256',
        },
        keyMaterial,
        { name: 'AES-GCM', length: 256 }, // AES-256-GCM
        false,
        ['encrypt', 'decrypt']
      )

      this.initialized = true
    } catch (error) {
      console.error('Failed to initialize encryption:', error)
      throw new Error('Encryption initialization failed')
    }
  }

  /**
   * Encrypt data before storing
   * @param data - Any serializable data
   * @returns Base64 encoded encrypted string
   */
  static async encrypt(data: unknown): Promise<string> {
    if (!this.key) {
      await this.init()
    }

    try {
      // Generate random IV (Initialization Vector) for this encryption
      const iv = crypto.getRandomValues(new Uint8Array(12))

      // Encode data as UTF-8
      const encoded = new TextEncoder().encode(JSON.stringify(data))

      // Encrypt using AES-GCM
      const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key!, encoded)

      // Combine IV + encrypted data
      const combined = new Uint8Array(iv.length + encrypted.byteLength)
      combined.set(iv, 0)
      combined.set(new Uint8Array(encrypted), iv.length)

      // Encode as base64 for storage
      return btoa(String.fromCharCode(...combined))
    } catch (error) {
      console.error('Encryption failed:', error)
      throw new Error('Failed to encrypt data')
    }
  }

  /**
   * Decrypt data when reading
   * @param encryptedData - Base64 encoded encrypted string
   * @returns Decrypted data
   */
  static async decrypt<T>(encryptedData: string): Promise<T> {
    if (!this.key) {
      await this.init()
    }

    try {
      // Decode base64
      const combined = Uint8Array.from(atob(encryptedData), c => c.charCodeAt(0))

      // Extract IV (first 12 bytes) and encrypted data
      const iv = combined.slice(0, 12)
      const data = combined.slice(12)

      // Decrypt using AES-GCM
      const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, this.key!, data)

      // Decode and parse JSON
      const decoded = new TextDecoder().decode(decrypted)
      return JSON.parse(decoded) as T
    } catch (error) {
      console.error('Decryption failed:', error)
      throw new Error('Failed to decrypt data - data may be corrupted or key changed')
    }
  }

  /**
   * Check if encryption is initialized
   */
  static isInitialized(): boolean {
    return this.initialized
  }

  /**
   * Reset encryption (for testing purposes)
   */
  static reset(): void {
    this.key = null
    this.initialized = false
  }
}

export default DataEncryption
