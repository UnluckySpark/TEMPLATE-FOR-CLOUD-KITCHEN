/**
 * Vercel Serverless Function: Menu Proxy
 * Fetches menu data from Google Sheets only (no XLSX fallback)
 */

export const config = {
  runtime: 'nodejs',
  maxDuration: 10,
}

/**
 * Fetch menu from Google Sheets
 */
async function fetchGoogleSheets(googleSheetsUrl) {
  const response = await fetch(googleSheetsUrl, {
    cache: 'no-cache',
  })

  if (!response.ok) {
    throw new Error(`Google Sheets returned ${response.status}`)
  }

  return await response.text()
}

/**
 * Send CSV response with appropriate headers
 */
function respondWithCSV(csvData, res) {
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('X-Menu-Source', 'google-sheets')
  return res.status(200).send(csvData)
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const googleSheetsUrl = process.env.GOOGLE_SHEETS_MENU_URL

  if (!googleSheetsUrl) {
    return res.status(500).json({
      error: 'Menu source not configured',
      message: 'GOOGLE_SHEETS_MENU_URL environment variable is missing. Please set it in Vercel dashboard or .env file.',
      action: 'Contact administrator to configure Google Sheets URL'
    })
  }

  try {
    console.log('[Menu API] Fetching from Google Sheets:', googleSheetsUrl)
    const csvData = await fetchGoogleSheets(googleSheetsUrl)
    console.log('[Menu API] ✓ Successfully fetched menu data')
    return respondWithCSV(csvData, res)
  } catch (error) {
    console.error('[Menu API] ✗ Failed to fetch from Google Sheets:', error)
    return res.status(500).json({
      error: 'Failed to fetch menu from Google Sheets',
      details: error.message,
      message: 'Please check:\n1. Google Sheet sharing is set to "Anyone with link can view"\n2. The GOOGLE_SHEETS_MENU_URL is correct\n3. The sheet is not deleted or moved',
      googleSheetsUrl
    })
  }
}
