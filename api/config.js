/**
 * Vercel Serverless Function: Config Proxy with Local Fallback
 * Proxies Google Drive config fetch with fallback to local config.json
 */

import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * Fetch config from local file (fallback source)
 */
function fetchLocalConfig() {
  // Try multiple paths for different deployment scenarios
  const paths = [
    join(process.cwd(), 'public', 'config.json'),
    join(process.cwd(), 'dist', 'config.json'),
    join(process.cwd(), 'config.json'),
  ]

  let lastError = null

  for (const configPath of paths) {
    try {
      console.log(`[Config API] Trying local config path: ${configPath}`)
      const fileContent = readFileSync(configPath, 'utf-8')
      const config = JSON.parse(fileContent)
      console.log(`[Config API] ✓ Config loaded from: ${configPath}`)
      return config
    } catch (error) {
      lastError = error
      console.log(`[Config API] ✗ Config not found at: ${configPath}`)
      continue
    }
  }

  console.error('[Config API] Local config fetch error:', lastError)
  throw lastError || new Error('Config file not found in any location')
}

/**
 * Send config response with appropriate headers
 */
function respondWithConfig(config, res, source) {
  // Set cache headers (5-min cache)
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('X-Config-Source', source) // Track data source

  return res.status(200).json(config)
}

export default async function handler(req, res) {
  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const googleDriveUrl = process.env.GOOGLE_DRIVE_CONFIG_URL

  if (!googleDriveUrl) {
    console.warn('[Config API] GOOGLE_DRIVE_CONFIG_URL not configured, trying local fallback')

    // If no Google Drive URL, go straight to local config
    try {
      const config = fetchLocalConfig()
      return respondWithConfig(config, res, 'local-file')
    } catch (localError) {
      return res.status(500).json({
        error: 'Config not configured',
        message: 'Neither Google Drive URL nor local config file is available',
      })
    }
  }

  // Try Google Drive first (primary source)
  try {
    console.log('[Config API] Fetching from Google Drive:', googleDriveUrl)
    const response = await fetch(googleDriveUrl, {
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-cache',
    })

    if (!response.ok) {
      throw new Error(`Google Drive returned ${response.status}`)
    }

    const config = await response.json()
    console.log('[Config API] ✓ Google Drive fetch successful')
    return respondWithConfig(config, res, 'google-drive')
  } catch (driveError) {
    console.warn('[Config API] ✗ Google Drive failed, trying local fallback')

    // Try local config (fallback source)
    try {
      const config = fetchLocalConfig()
      return respondWithConfig(config, res, 'local-file')
    } catch (localError) {
      // Both sources failed
      console.error('[Config API] All config sources failed:', {
        driveError: driveError.message,
        localError: localError.message,
      })

      return res.status(500).json({
        error: 'All config sources failed',
        details: {
          googleDrive: driveError.message,
          localFile: localError.message,
        },
        message: 'Unable to fetch config from any source',
      })
    }
  }
}
