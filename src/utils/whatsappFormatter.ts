/**
 * WhatsApp Formatter
 * Generates formatted WhatsApp messages for orders with per-item notes
 */

import type { CartItem } from '../types/cart'
import type { OrderDetails } from '../types/order'
import type { BillBreakdown } from './billCalculator'
import { formatCurrencyShort } from './billCalculator'

/**
 * Format WhatsApp order message with verification link (tamper-proof)
 *
 * @param order - Order details
 * @param bill - Bill breakdown
 * @param businessName - Restaurant name
 * @param orderId - Unique order ID
 * @param verificationUrl - Full URL to verification page
 * @returns Formatted WhatsApp message with verification link
 *
 * @example
 * ```ts
 * const message = formatWhatsAppOrderWithVerification(order, bill, 'Tasty Kitchen', 'ORD-123456', 'https://...')
 * // Returns formatted message with verification link
 * ```
 */
export function formatWhatsAppOrderWithVerification(
  order: OrderDetails,
  bill: BillBreakdown,
  businessName: string,
  orderId: string,
  verificationUrl: string
): string {
  const lines: string[] = []

  // Header with business name
  lines.push(`*NEW ORDER FROM ${businessName.toUpperCase()}*`)
  lines.push(`Order ID: *${orderId}*`)
  lines.push(`================================`)
  lines.push(``)

  // Customer Details
  lines.push(`*CUSTOMER DETAILS*`)
  lines.push(`Name: ${order.customer.name}`)
  lines.push(`Phone: ${order.customer.phone}`)
  lines.push(``)

  // Order Items (with per-item notes)
  lines.push(`*ORDER ITEMS*`)
  order.cartItems.forEach(item => {
    const itemTotal = item.price * item.quantity
    lines.push(`${item.quantity}x ${item.name} - ${formatCurrencyShort(itemTotal)}`)

    // Per-item special notes (indented, italic)
    if (item.specialNotes && item.specialNotes.trim()) {
      lines.push(`   _Note: ${item.specialNotes}_`)
    }
  })
  lines.push(``)

  // Bill Summary
  lines.push(`*BILL SUMMARY*`)
  lines.push(`Subtotal: ${formatCurrencyShort(bill.subtotal)}`)

  // Delivery charge - clear display
  if (bill.deliveryWaived) {
    if (bill.deliveryCharge > 0) {
      lines.push(`Delivery: *FREE!* (You saved ${formatCurrencyShort(bill.deliveryCharge)})`)
    } else {
      lines.push(`Delivery: *FREE*`)
    }
  } else {
    lines.push(`Delivery: ${formatCurrencyShort(bill.deliveryCharge)}`)
  }

  lines.push(`--------------------------------`)
  lines.push(`*TOTAL: ${formatCurrencyShort(bill.total)}*`)
  lines.push(`_All prices include taxes_`)
  lines.push(``)

  // Delivery Details
  lines.push(`*DELIVERY DETAILS*`)
  if (order.delivery.type === 'home') {
    lines.push(`Type: Home Delivery`)
    lines.push(`Address: ${order.delivery.address}`)
  } else {
    lines.push(`Type: Train Delivery`)
    lines.push(`Train No: ${order.delivery.trainNo}`)
    lines.push(`Seat: ${order.delivery.seatNo}, Coach: ${order.delivery.coach}`)
  }

  // Special Instructions (overall order notes)
  if (order.specialInstructions && order.specialInstructions.trim()) {
    lines.push(``)
    lines.push(`*SPECIAL INSTRUCTIONS*`)
    lines.push(order.specialInstructions)
  }

  // Verification Link
  lines.push(``)
  lines.push(`================================`)
  lines.push(`*ORDER VERIFICATION*`)
  lines.push(verificationUrl)
  lines.push(`_Link expires after 7 days_`)
  lines.push(``)

  // Footer
  lines.push(`================================`)
  lines.push(`_Ordered via ${businessName} Website_`)

  return lines.join('\n')
}

/**
 * Format WhatsApp order message with emojis and formatting (deprecated - use formatWhatsAppOrderWithVerification)
 *
 * @param order - Order details
 * @param bill - Bill breakdown
 * @param businessName - Restaurant name
 * @returns Formatted WhatsApp message
 *
 * @example
 * ```ts
 * const message = formatWhatsAppOrder(orderDetails, billBreakdown, 'Tasty Kitchen')
 * // Returns formatted message with items, notes, bill, and delivery
 * ```
 */
export function formatWhatsAppOrder(
  order: OrderDetails,
  bill: BillBreakdown,
  businessName: string
): string {
  const lines: string[] = []

  // Header with business name
  lines.push(`*NEW ORDER FROM ${businessName.toUpperCase()}*`)
  lines.push(`================================`)
  lines.push(``)

  // Customer Details
  lines.push(`*CUSTOMER DETAILS*`)
  lines.push(`Name: ${order.customer.name}`)
  lines.push(`Phone: ${order.customer.phone}`)
  lines.push(``)

  // Order Items (with per-item notes)
  lines.push(`*ORDER ITEMS*`)
  order.cartItems.forEach(item => {
    const itemTotal = item.price * item.quantity
    lines.push(`${item.quantity}x ${item.name} - ${formatCurrencyShort(itemTotal)}`)

    // Per-item special notes (indented, italic)
    if (item.specialNotes && item.specialNotes.trim()) {
      lines.push(`   _Note: ${item.specialNotes}_`)
    }
  })
  lines.push(``)

  // Bill Summary
  lines.push(`*BILL SUMMARY*`)
  lines.push(`Subtotal: ${formatCurrencyShort(bill.subtotal)}`)

  // Delivery charge - clear display
  if (bill.deliveryWaived) {
    if (bill.deliveryCharge > 0) {
      lines.push(`Delivery: *FREE!* (You saved ${formatCurrencyShort(bill.deliveryCharge)})`)
    } else {
      lines.push(`Delivery: *FREE*`)
    }
  } else {
    lines.push(`Delivery: ${formatCurrencyShort(bill.deliveryCharge)}`)
  }

  lines.push(`--------------------------------`)
  lines.push(`*TOTAL: ${formatCurrencyShort(bill.total)}*`)
  lines.push(`_All prices include taxes_`)
  lines.push(``)

  // Delivery Details
  lines.push(`*DELIVERY DETAILS*`)
  if (order.delivery.type === 'home') {
    lines.push(`Type: Home Delivery`)
    lines.push(`Address: ${order.delivery.address}`)
  } else {
    lines.push(`Type: Train Delivery`)
    lines.push(`Train No: ${order.delivery.trainNo}`)
    lines.push(`Seat: ${order.delivery.seatNo}, Coach: ${order.delivery.coach}`)
  }

  // Special Instructions (overall order notes)
  if (order.specialInstructions && order.specialInstructions.trim()) {
    lines.push(``)
    lines.push(`*SPECIAL INSTRUCTIONS*`)
    lines.push(order.specialInstructions)
  }

  // Footer
  lines.push(``)
  lines.push(`================================`)
  lines.push(`_Ordered via ${businessName} Website_`)

  return lines.join('\n')
}

/**
 * Format compact WhatsApp message (shorter version)
 *
 * @param order - Order details
 * @param bill - Bill breakdown
 * @returns Compact formatted message
 */
export function formatWhatsAppOrderCompact(order: OrderDetails, bill: BillBreakdown): string {
  const lines: string[] = []

  lines.push(`*New Order*`)
  lines.push(``)

  // Items
  order.cartItems.forEach(item => {
    lines.push(`${item.quantity}× ${item.name}`)
    if (item.specialNotes) {
      lines.push(`   _${item.specialNotes}_`)
    }
  })

  lines.push(``)
  lines.push(`Total: *${formatCurrencyShort(bill.total)}*`)

  // Delivery
  if (order.delivery.type === 'home') {
    lines.push(`Address: ${order.delivery.address}`)
  } else {
    lines.push(`Train ${order.delivery.trainNo}, Seat ${order.delivery.seatNo}`)
  }

  if (order.specialInstructions) {
    lines.push(``)
    lines.push(`Note: ${order.specialInstructions}`)
  }

  return lines.join('\n')
}

/**
 * Format WhatsApp message with PDF download link
 * Shorter message with link to detailed PDF order document
 *
 * @param order - Order details
 * @param bill - Bill breakdown
 * @param businessName - Restaurant name
 * @param pdfUrl - URL to the generated PDF
 * @param password - PDF password
 * @returns Formatted WhatsApp message with PDF link
 *
 * @example
 * ```ts
 * const message = formatWhatsAppOrderWithPDF(order, bill, 'Camellia', 'https://...pdf', 'secret123')
 * // Returns formatted message with PDF download link
 * ```
 */
export function formatWhatsAppOrderWithPDF(
  order: OrderDetails,
  bill: BillBreakdown,
  businessName: string,
  pdfUrl: string,
  password: string
): string {
  const lines: string[] = []

  // Header
  lines.push(`*NEW ORDER FROM ${businessName.toUpperCase()}*`)
  lines.push(`================================`)
  lines.push(``)

  // Customer
  lines.push(`*Customer:* ${order.customer.name}`)
  lines.push(`*Phone:* ${order.customer.phone}`)
  lines.push(``)

  // Quick Summary
  const itemCount = order.cartItems.reduce((sum, item) => sum + item.quantity, 0)
  lines.push(`*Order Summary:* ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`)
  lines.push(`*Total Amount:* ${formatCurrencyShort(bill.total)}`)
  lines.push(``)

  // Delivery Info
  if (order.delivery.type === 'home') {
    lines.push(`*Delivery:* Home`)
    lines.push(`Address: ${order.delivery.address}`)
  } else {
    lines.push(`*Delivery:* Train ${order.delivery.trainNo}`)
    lines.push(`Seat: ${order.delivery.seatNo}, Coach: ${order.delivery.coach}`)
  }
  lines.push(``)

  // PDF Link (MAIN FEATURE)
  lines.push(`================================`)
  lines.push(`*DETAILED ORDER PDF*`)
  lines.push(pdfUrl)
  lines.push(``)
  lines.push(`*Password:* ${password}`)
  lines.push(`_Valid for 1 hour_`)
  lines.push(``)

  // Footer
  lines.push(`================================`)
  lines.push(`_Ordered via ${businessName} Website_`)

  return lines.join('\n')
}

/**
 * Generate WhatsApp link with message
 *
 * @param message - Pre-formatted message
 * @param whatsappNumber - Business WhatsApp number (with or without country code)
 * @returns WhatsApp web link (wa.me)
 *
 * @example
 * ```ts
 * const link = generateWhatsAppLink(message, '919876543210')
 * // Returns: https://wa.me/919876543210?text=...
 * ```
 */
export function generateWhatsAppLink(message: string, whatsappNumber: string): string {
  // Remove any + or spaces from phone number
  const cleanNumber = whatsappNumber.replace(/[+\s-()]/g, '')

  // Encode message for URL
  const encoded = encodeURIComponent(message)

  // Generate wa.me link (opens WhatsApp web or app)
  return `https://wa.me/${cleanNumber}?text=${encoded}`
}

/**
 * Open WhatsApp with order (opens in new tab)
 *
 * @param order - Order details
 * @param bill - Bill breakdown
 * @param businessName - Restaurant name
 * @param whatsappNumber - Business WhatsApp number
 *
 * @example
 * ```ts
 * openWhatsAppOrder(orderDetails, bill, 'Tasty Kitchen', '919876543210')
 * // Opens WhatsApp in new tab with formatted order message
 * ```
 */
export function openWhatsAppOrder(
  order: OrderDetails,
  bill: BillBreakdown,
  businessName: string,
  whatsappNumber: string
): void {
  const message = formatWhatsAppOrder(order, bill, businessName)
  const link = generateWhatsAppLink(message, whatsappNumber)

  // Open in new tab (mobile will open WhatsApp app)
  window.open(link, '_blank', 'noopener,noreferrer')
}

/**
 * Validate order before sending to WhatsApp
 *
 * @param order - Order details
 * @param bill - Bill breakdown
 * @returns Error message if invalid, null if valid
 */
export function validateOrder(order: OrderDetails, bill: BillBreakdown): string | null {
  // Check if cart is empty
  if (order.cartItems.length === 0) {
    return 'Your cart is empty. Add items before ordering.'
  }

  // Check minimum order value
  if (!bill.meetsMinimum) {
    return `Minimum order value is ${formatCurrencyShort(bill.minimumOrderValue)}.`
  }

  // Check customer details
  if (!order.customer.name || order.customer.name.trim() === '') {
    return 'Please enter your name.'
  }

  if (!order.customer.phone || order.customer.phone.trim() === '') {
    return 'Please enter your phone number.'
  }

  // Validate phone number (basic check)
  const phoneRegex = /^[0-9]{10,15}$/
  const cleanPhone = order.customer.phone.replace(/[+\s-()]/g, '')
  if (!phoneRegex.test(cleanPhone)) {
    return 'Please enter a valid phone number.'
  }

  // Check delivery details
  if (order.delivery.type === 'home') {
    if (!order.delivery.address || order.delivery.address.trim() === '') {
      return 'Please enter your delivery address.'
    }
  } else if (order.delivery.type === 'train') {
    if (!order.delivery.trainNo || order.delivery.trainNo.trim() === '') {
      return 'Please enter train number.'
    }
    if (!order.delivery.seatNo || order.delivery.seatNo.trim() === '') {
      return 'Please enter seat number.'
    }
    if (!order.delivery.coach || order.delivery.coach.trim() === '') {
      return 'Please enter coach number.'
    }
  }

  return null // Valid
}

/**
 * Sanitize input to prevent XSS in WhatsApp messages
 *
 * @param input - User input string
 * @returns Sanitized string
 */
export function sanitizeInput(input: string): string {
  // Remove any potentially harmful characters
  // WhatsApp will escape most things anyway, but good practice
  return input
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .trim()
}

/**
 * Format item count summary
 *
 * @param cartItems - Cart items
 * @returns Summary like "5 items (3 dishes)"
 */
export function formatItemSummary(cartItems: CartItem[]): string {
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const uniqueItems = cartItems.length

  if (uniqueItems === 1) {
    return `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`
  }

  return `${totalItems} ${totalItems === 1 ? 'item' : 'items'} (${uniqueItems} ${uniqueItems === 1 ? 'dish' : 'dishes'})`
}
