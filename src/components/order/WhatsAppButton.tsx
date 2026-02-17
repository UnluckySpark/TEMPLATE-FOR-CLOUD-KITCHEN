/**
 * WhatsAppButton Component
 * Button to send order via WhatsApp with validation
 */

import { useState } from 'react'
import { MessageCircle, AlertCircle, CheckCircle, Clock } from 'lucide-react'
import type { OrderDetails } from '../../types/order'
import type { BillBreakdown } from '../../utils/billCalculator'
import {
  formatWhatsAppOrder,
  formatWhatsAppOrderWithPDF,
  formatWhatsAppOrderWithVerification,
  generateWhatsAppLink,
  validateOrder,
} from '../../utils/whatsappFormatter'
import { orderHistoryStorage } from '../../services/storageService'
import { useConfig } from '../../context'
import { isShopOpen } from '../../utils/timeUtils'

interface WhatsAppButtonProps {
  /**
   * Order details
   */
  order: OrderDetails

  /**
   * Bill breakdown
   */
  bill: BillBreakdown

  /**
   * Business name
   */
  businessName: string

  /**
   * WhatsApp number
   */
  whatsappNumber: string

  /**
   * Button text
   */
  text?: string

  /**
   * Button variant
   */
  variant?: 'primary' | 'success'

  /**
   * Full width button
   */
  fullWidth?: boolean

  /**
   * Additional CSS classes
   */
  className?: string

  /**
   * Callback when order is sent
   */
  onOrderSent?: (order: OrderDetails) => void

  /**
   * Callback on error
   */
  onError?: (error: string) => void
}

/**
 * WhatsApp order button with validation
 */
export function WhatsAppButton({
  order,
  bill,
  businessName,
  whatsappNumber,
  text = 'Order via WhatsApp',
  variant = 'success',
  fullWidth = false,
  className = '',
  onOrderSent,
  onError,
}: WhatsAppButtonProps) {
  const { config } = useConfig()
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Check shop status
  const { state, statusText } = isShopOpen(config.business)
  const isShopClosed = state === 'closed'

  const handleClick = async () => {
    if (isShopClosed) return

    try {
      setIsProcessing(true)
      setError(null)
      setSuccess(false)

      // Validate order
      const validationError = validateOrder(order, bill)
      if (validationError) {
        setError(validationError)
        onError?.(validationError)
        return
      }

      let message: string
      let pdfUrl: string | undefined
      let orderId: string | undefined
      let verificationUrl: string | undefined

      // First, save order to database for verification
      try {
        const saveResponse = await fetch('/api/save-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            order,
            bill,
            businessName,
          }),
        })

        if (saveResponse.ok) {
          const saveData = await saveResponse.json()
          orderId = saveData.orderId
          verificationUrl = saveData.verificationUrl
          console.log('✓ Order saved to database:', orderId)
        } else {
          console.warn('⚠ Failed to save order to database, continuing without verification')
        }
      } catch (saveError) {
        console.error('Order save error:', saveError)
        console.warn('⚠ Continuing without verification link')
      }

      // Check if PDF generation is enabled
      const pdfEnabled = config.pdf?.enabled === true

      if (pdfEnabled) {
        try {
          // Generate PDF via API
          const pdfResponse = await fetch('/api/generate-pdf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              order,
              bill,
              businessName,
            }),
          })

          if (!pdfResponse.ok) {
            throw new Error(`PDF generation failed: ${pdfResponse.statusText}`)
          }

          const pdfData = await pdfResponse.json()

          if (pdfData.success && pdfData.pdfUrl) {
            // Use PDF message format
            message = formatWhatsAppOrderWithPDF(
              order,
              bill,
              businessName,
              pdfData.pdfUrl,
              pdfData.password
            )
            pdfUrl = pdfData.pdfUrl
          } else {
            throw new Error('Invalid PDF response')
          }
        } catch (pdfError) {
          console.error('PDF generation error:', pdfError)

          // Fallback to verification link or plain text
          if (orderId && verificationUrl) {
            console.warn('Falling back to verification link message')
            message = formatWhatsAppOrderWithVerification(order, bill, businessName, orderId, verificationUrl)
          } else if (config.pdf?.fallbackToPlainText) {
            console.warn('Falling back to plain text message')
            message = formatWhatsAppOrder(order, bill, businessName)
          } else {
            throw pdfError
          }
        }
      } else {
        // PDF disabled, use verification link if available, otherwise plain text
        if (orderId && verificationUrl) {
          message = formatWhatsAppOrderWithVerification(order, bill, businessName, orderId, verificationUrl)
        } else {
          message = formatWhatsAppOrder(order, bill, businessName)
        }
      }

      const link = generateWhatsAppLink(message, whatsappNumber)

      // Save to order history with PDF URL (async, don't wait)
      const orderWithTimestamp: OrderDetails & { pdfUrl?: string } = {
        ...order,
        createdAt: Date.now(),
        ...(pdfUrl && { pdfUrl }),
      }

      orderHistoryStorage
        .add(orderWithTimestamp)
        .catch(err => console.error('Failed to save order history:', err))

      // Open WhatsApp (in new tab)
      window.open(link, '_blank', 'noopener,noreferrer')

      // Show success state
      setSuccess(true)
      onOrderSent?.(orderWithTimestamp)

      // Reset success state after 3 seconds
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process order'
      setError(errorMessage)
      onError?.(errorMessage)
    } finally {
      setIsProcessing(false)
    }
  }

  const buttonClass = `
    relative inline-flex items-center justify-center gap-2 rounded-2xl px-8 py-4 font-bold text-lg
    transition-all duration-300 shadow-xl
    ${isShopClosed 
       ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none' 
       : 'disabled:cursor-not-allowed disabled:opacity-50 active:scale-95'
    }
    ${!isShopClosed && fullWidth ? 'w-full' : ''}
    ${
      !isShopClosed && variant === 'primary'
        ? 'bg-primary-600 text-white shadow-primary-500/30 hover:bg-primary-700 hover:shadow-primary-600/40'
        : !isShopClosed 
          ? 'bg-emerald-600 text-white shadow-emerald-500/30 hover:bg-emerald-700 hover:shadow-emerald-600/40' 
          : ''
    }
    ${success ? 'bg-emerald-600 hover:bg-emerald-600 shadow-none' : ''}
    ${className}
  `

  if (isShopClosed) {
    return (
      <div className="space-y-3">
        <button type="button" disabled className={`${buttonClass} w-full`}>
          <Clock className="h-5 w-5" />
          <span>Ordering Closed</span>
        </button>
        <div className="flex items-start gap-2 rounded-xl bg-orange-50 p-3 text-sm text-orange-800 border border-orange-100">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <p className="font-medium">
            We are currently closed. {statusText}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={isProcessing || success}
        className={buttonClass}
      >
        {success ? (
          <>
            <CheckCircle className="h-5 w-5" />
            <span>Check WhatsApp</span>
          </>
        ) : isProcessing ? (
          <>
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            <span>Preparing Order...</span>
          </>
        ) : (
          <>
            <MessageCircle className="h-5 w-5" />
            <span>{text}</span>
          </>
        )}
      </button>

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}
    </div>
  )
}

/**
 * Compact WhatsApp button (icon only)
 */
export function WhatsAppButtonCompact({
  order,
  bill,
  businessName,
  whatsappNumber,
  onOrderSent,
}: Omit<WhatsAppButtonProps, 'text' | 'variant' | 'fullWidth' | 'className'>) {
  const [isProcessing, setIsProcessing] = useState(false)
  const { config } = useConfig()

  const handleClick = async () => {
    try {
      setIsProcessing(true)

      // Validate order
      const validationError = validateOrder(order, bill)
      if (validationError) {
        alert(validationError)
        return
      }

      let message: string
      let pdfUrl: string | undefined
      let orderId: string | undefined
      let verificationUrl: string | undefined

      // First, save order to database for verification
      try {
        const saveResponse = await fetch('/api/save-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            order,
            bill,
            businessName,
          }),
        })

        if (saveResponse.ok) {
          const saveData = await saveResponse.json()
          orderId = saveData.orderId
          verificationUrl = saveData.verificationUrl
          console.log('[WhatsApp Compact] ✓ Order saved to database:', orderId)
        } else {
          console.warn('[WhatsApp Compact] ⚠ Failed to save order to database')
        }
      } catch (saveError) {
        console.error('[WhatsApp Compact] Order save error:', saveError)
      }

      // Check if PDF generation is enabled
      const pdfEnabled = config.pdf?.enabled === true

      if (pdfEnabled) {
        try {
          console.log('[WhatsApp Compact] Generating PDF for order...')
          // Generate PDF via API
          const pdfResponse = await fetch('/api/generate-pdf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              order,
              bill,
              businessName,
            }),
          })

          console.log('[WhatsApp Compact] PDF API response status:', pdfResponse.status)

          if (!pdfResponse.ok) {
            const errorData = await pdfResponse.json().catch(() => ({}))
            console.error('[WhatsApp Compact] PDF generation failed:', errorData)
            throw new Error(`PDF generation failed: ${pdfResponse.statusText}`)
          }

          const pdfData = await pdfResponse.json()

          if (pdfData.success && pdfData.pdfUrl) {
            console.log('[WhatsApp Compact] ✓ PDF generated successfully:', pdfData.pdfUrl)
            // Use PDF message format
            message = formatWhatsAppOrderWithPDF(
              order,
              bill,
              businessName,
              pdfData.pdfUrl,
              pdfData.password
            )
            pdfUrl = pdfData.pdfUrl
          } else {
            throw new Error('Invalid PDF response')
          }
        } catch (pdfError) {
          console.error('[WhatsApp Compact] PDF error:', pdfError)

          // Fallback to verification link or plain text
          if (orderId && verificationUrl) {
            console.warn('[WhatsApp Compact] Falling back to verification link message')
            message = formatWhatsAppOrderWithVerification(order, bill, businessName, orderId, verificationUrl)
          } else if (config.pdf?.fallbackToPlainText) {
            console.warn('[WhatsApp Compact] Falling back to plain text message')
            message = formatWhatsAppOrder(order, bill, businessName)
          } else {
            throw pdfError
          }
        }
      } else {
        // PDF disabled, use verification link if available, otherwise plain text
        if (orderId && verificationUrl) {
          message = formatWhatsAppOrderWithVerification(order, bill, businessName, orderId, verificationUrl)
        } else {
          message = formatWhatsAppOrder(order, bill, businessName)
        }
      }

      const link = generateWhatsAppLink(message, whatsappNumber)

      // Save to order history with PDF URL
      const orderWithTimestamp: OrderDetails & { pdfUrl?: string } = {
        ...order,
        createdAt: Date.now(),
        ...(pdfUrl && { pdfUrl }),
      }

      orderHistoryStorage
        .add(orderWithTimestamp)
        .catch(err => console.error('Failed to save order history:', err))

      window.open(link, '_blank', 'noopener,noreferrer')
      onOrderSent?.(orderWithTimestamp)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process order'
      alert(errorMessage)
      console.error('[WhatsApp Compact] Order error:', err)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isProcessing}
      className="inline-flex items-center gap-2 rounded-full bg-green-600 p-3 text-white shadow-lg transition-all hover:bg-green-700 disabled:opacity-50"
      title="Order via WhatsApp"
    >
      {isProcessing ? (
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
      ) : (
        <MessageCircle className="h-5 w-5" />
      )}
    </button>
  )
}