/**
 * Bill Calculator
 * Calculates order total with delivery charges
 *
 * IMPORTANT: Tax is INCLUDED in item prices - no separate calculation!
 */

import type { CartItem } from '../types/cart'
import type { AppConfig } from '../types/config'

export interface BillBreakdown {
  /**
   * Subtotal (sum of all item prices × quantities)
   * Tax is already included in item prices!
   */
  subtotal: number

  /**
   * Delivery charge based on delivery type
   */
  deliveryCharge: number

  /**
   * Final total amount (subtotal + delivery)
   */
  total: number

  /**
   * Whether delivery charge was waived (free delivery)
   */
  deliveryWaived: boolean

  /**
   * Delivery type used for calculation
   */
  deliveryType: 'home' | 'train'

  /**
   * Minimum order value (from config)
   */
  minimumOrderValue: number

  /**
   * Whether order meets minimum value
   */
  meetsMinimum: boolean

  /**
   * Amount needed to qualify for free delivery
   */
  amountForFreeDelivery?: number
}

/**
 * Calculate bill breakdown
 *
 * @param cartItems - Items in cart
 * @param deliveryType - Type of delivery ('home' or 'train')
 * @param config - App configuration
 * @returns Bill breakdown with subtotal, delivery, and total
 *
 * @example
 * ```ts
 * const bill = calculateBill(cartItems, 'home', config)
 * // Cart ₹450 + Delivery ₹40 = Total ₹490
 *
 * const bill2 = calculateBill(cartItems, 'home', config)
 * // Cart ₹550 + Delivery FREE = Total ₹550
 * ```
 */
export function calculateBill(
  cartItems: CartItem[],
  deliveryType: 'home' | 'train',
  config: AppConfig
): BillBreakdown {
  // Calculate subtotal (prices already include tax!)
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

  // Get delivery config for selected type
  const deliveryConfig =
    deliveryType === 'home' ? config.delivery.homeDelivery : config.delivery.trainDelivery

  // Determine delivery charge
  let deliveryCharge = deliveryConfig.charge
  let deliveryWaived = false
  let amountForFreeDelivery: number | undefined

  // Check if delivery charges are globally disabled
  if (!config.delivery.chargesEnabled) {
    deliveryCharge = 0
    deliveryWaived = true
  } else {
    // Apply free delivery if subtotal meets threshold
    if (subtotal >= deliveryConfig.freeAbove) {
      deliveryCharge = 0
      deliveryWaived = true
    } else {
      // Calculate how much more is needed for free delivery
      amountForFreeDelivery = deliveryConfig.freeAbove - subtotal
    }
  }

  // Check if order meets minimum value
  const minimumOrderValue = config.pricing?.minimumOrderValue || 0
  const meetsMinimum = subtotal >= minimumOrderValue

  return {
    subtotal,
    deliveryCharge,
    total: subtotal + deliveryCharge,
    deliveryWaived,
    deliveryType,
    minimumOrderValue,
    meetsMinimum,
    amountForFreeDelivery,
  }
}

/**
 * Format currency amount in INR
 *
 * @param amount - Amount in rupees
 * @param showSymbol - Whether to show ₹ symbol
 * @returns Formatted currency string
 *
 * @example
 * ```ts
 * formatCurrency(250) // "₹250.00"
 * formatCurrency(250, false) // "250.00"
 * formatCurrency(99.5) // "₹99.50"
 * ```
 */
export function formatCurrency(amount: number, showSymbol: boolean = true): string {
  const formatted = amount.toFixed(2)
  return showSymbol ? `₹${formatted}` : formatted
}

/**
 * Format currency without decimals
 *
 * @param amount - Amount in rupees
 * @param showSymbol - Whether to show ₹ symbol
 * @returns Formatted currency string
 *
 * @example
 * ```ts
 * formatCurrencyShort(250) // "₹250"
 * formatCurrencyShort(99.5) // "₹100"
 * ```
 */
export function formatCurrencyShort(amount: number, showSymbol: boolean = true): string {
  const rounded = Math.round(amount)
  return showSymbol ? `₹${rounded}` : rounded.toString()
}

/**
 * Calculate savings from free delivery
 *
 * @param breakdown - Bill breakdown
 * @param config - App configuration
 * @returns Savings amount (0 if no free delivery)
 */
export function calculateSavings(breakdown: BillBreakdown, config: AppConfig): number {
  if (!breakdown.deliveryWaived) return 0

  const deliveryConfig =
    breakdown.deliveryType === 'home' ? config.delivery.homeDelivery : config.delivery.trainDelivery

  return deliveryConfig.charge
}

/**
 * Get delivery charge display text
 *
 * @param breakdown - Bill breakdown
 * @returns Display text for delivery charge ("FREE" or "₹40")
 */
export function getDeliveryChargeText(breakdown: BillBreakdown): string {
  if (breakdown.deliveryWaived) {
    return 'FREE'
  }
  return formatCurrencyShort(breakdown.deliveryCharge)
}

/**
 * Get message about how much more is needed for free delivery
 *
 * @param breakdown - Bill breakdown
 * @returns Message string or null if free delivery already applied
 *
 * @example
 * ```ts
 * getFreeDeliveryMessage(bill) // "Add ₹50 more for free delivery"
 * ```
 */
export function getFreeDeliveryMessage(breakdown: BillBreakdown): string | null {
  if (breakdown.deliveryWaived || !breakdown.amountForFreeDelivery) {
    return null
  }

  return `Add ${formatCurrencyShort(breakdown.amountForFreeDelivery)} more for free delivery`
}

/**
 * Check if cart is empty
 *
 * @param cartItems - Cart items
 * @returns True if cart has no items
 */
export function isCartEmpty(cartItems: CartItem[]): boolean {
  return cartItems.length === 0
}

/**
 * Get total item count in cart
 *
 * @param cartItems - Cart items
 * @returns Total quantity of all items
 */
export function getTotalItemCount(cartItems: CartItem[]): number {
  return cartItems.reduce((sum, item) => sum + item.quantity, 0)
}

/**
 * Validate minimum order value
 *
 * @param breakdown - Bill breakdown
 * @returns Error message if minimum not met, null otherwise
 */
export function validateMinimumOrder(breakdown: BillBreakdown): string | null {
  if (!breakdown.meetsMinimum && breakdown.minimumOrderValue > 0) {
    const needed = breakdown.minimumOrderValue - breakdown.subtotal
    return `Minimum order value is ${formatCurrencyShort(breakdown.minimumOrderValue)}. Add ${formatCurrencyShort(needed)} more.`
  }
  return null
}
