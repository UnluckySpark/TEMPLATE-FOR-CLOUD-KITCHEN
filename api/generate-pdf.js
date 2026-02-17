/**
 * Vercel Serverless Function: PDF Generation
 * Generates password-protected PDF invoices and uploads to Vercel Blob Storage
 */

import { put } from '@vercel/blob'
import { generateOrderPDF } from '../src/utils/pdfGenerator.ts'
import { calculateBill } from '../src/utils/billCalculator.ts'

export const config = {
  runtime: 'nodejs',
  maxDuration: 10, // 10 seconds max for PDF generation
}

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // Parse request body
    const { order, bill, businessName } = req.body

    // Validate required fields
    if (!order || !order.cartItems || !order.customer || !order.delivery) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Missing required order fields',
      })
    }

    if (!bill || typeof bill.total !== 'number') {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Missing or invalid bill breakdown',
      })
    }

    // Fetch config from public file
    const configUrl = process.env.GOOGLE_DRIVE_CONFIG_URL
    let config

    try {
      const configResponse = await fetch(configUrl || `${req.headers.origin || 'http://localhost:5173'}/config.json`)
      config = await configResponse.json()
    } catch (configError) {
      console.error('Failed to fetch config:', configError)
      return res.status(500).json({
        error: 'Configuration error',
        message: 'Failed to load business configuration',
      })
    }

    // Check if PDF feature is enabled
    if (!config.pdf?.enabled) {
      return res.status(400).json({
        error: 'PDF feature disabled',
        message: 'PDF generation is currently disabled in configuration',
      })
    }

    // Get PDF password from config
    const password = config.pdf.password || 'default123'

    // Generate PDF
    let pdfBuffer
    try {
      pdfBuffer = await generateOrderPDF({
        order,
        bill,
        config,
        password,
      })
    } catch (pdfError) {
      console.error('PDF generation error:', pdfError)
      return res.status(500).json({
        error: 'PDF generation failed',
        message: pdfError.message || 'Failed to generate PDF document',
      })
    }

    // Get Blob storage token
    const blobToken = process.env.BLOB_READ_WRITE_TOKEN

    if (!blobToken) {
      console.error('Missing BLOB_READ_WRITE_TOKEN environment variable')
      return res.status(500).json({
        error: 'Configuration error',
        message: 'Blob storage not configured',
      })
    }

    // Upload to Vercel Blob Storage
    const filename = `orders/order-${Date.now()}-${generateRandomId()}.pdf`

    let blobResult
    try {
      blobResult = await put(filename, pdfBuffer, {
        access: 'public',
        contentType: 'application/pdf',
        token: blobToken,
        // Auto-delete after 1 hour (3600 seconds)
        addRandomSuffix: false,
        cacheControlMaxAge: 3600,
      })
    } catch (blobError) {
      console.error('Blob upload error:', blobError)
      return res.status(500).json({
        error: 'Upload failed',
        message: 'Failed to upload PDF to storage',
      })
    }

    // Calculate expiration time (1 hour from now)
    const expiresAt = Date.now() + 3600000 // 1 hour in milliseconds

    // Return success response
    return res.status(200).json({
      success: true,
      pdfUrl: blobResult.url,
      password: password,
      expiresAt,
      filename: blobResult.pathname,
    })
  } catch (error) {
    console.error('Unexpected error in generate-pdf:', error)
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message || 'An unexpected error occurred',
    })
  }
}

/**
 * Generate a random ID for filename uniqueness
 */
function generateRandomId() {
  return Math.random().toString(36).substring(2, 15)
}
