/**
 * BillBreakdown Component
 * Displays order bill with subtotal, delivery, and total
 */

import type { BillBreakdown as BillBreakdownType } from '../../utils/billCalculator'
import {
  formatCurrencyShort,
  getDeliveryChargeText,
  getFreeDeliveryMessage,
  calculateSavings,
} from '../../utils/billCalculator'
import { useConfig } from '../../context'
import { Tag, Truck, Train, CheckCircle, ShieldCheck } from '@phosphor-icons/react'

interface BillBreakdownProps {
  /**
   * Bill breakdown data
   */
  breakdown: BillBreakdownType

  /**
   * Show detailed breakdown (default: true)
   */
  showDetails?: boolean

  /**
   * Show free delivery message (default: true)
   */
  showFreeDeliveryMessage?: boolean

  /**
   * Additional CSS classes
   */
  className?: string
}

/**
 * Bill breakdown display component
 *
 * @example
 * ```tsx
 * const bill = calculateBill(cartItems, 'home', config)
 * return <BillBreakdown breakdown={bill} />
 * ```
 */
export function BillBreakdown({
  breakdown,
  showDetails = true,
  showFreeDeliveryMessage = true,
  className = '',
}: BillBreakdownProps) {
  const { config } = useConfig()
  const savings = calculateSavings(breakdown, config)
  const freeDeliveryMessage = getFreeDeliveryMessage(breakdown)

  // Delivery type icon
  const DeliveryIcon = breakdown.deliveryType === 'home' ? Truck : Train
  const deliveryTypeLabel = breakdown.deliveryType === 'home' ? 'Home Delivery' : 'Train Delivery'

  return (
    <div className={`space-y-8 ${className}`}>
      {/* Bill Details */}
      {showDetails && (
        <div className="space-y-4">
          {/* Subtotal */}
          <div className="flex items-center justify-between text-gray-500 font-medium">
            <span>Item Total</span>
            <span className="text-navy-900 font-bold">{formatCurrencyShort(breakdown.subtotal)}</span>
          </div>

          {/* Delivery Charge */}
          <div className="flex items-center justify-between text-gray-500 font-medium group">
            <div className="flex items-center gap-3">
              <div className="bg-gray-50 p-2 rounded-lg group-hover:bg-gray-100 transition-colors">
                <DeliveryIcon className="h-4 w-4 text-gray-500" weight="duotone" />
              </div>
              <span className="group-hover:text-navy-700 transition-colors">{deliveryTypeLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              {breakdown.deliveryWaived ? (
                <>
                  <span className="text-sm text-gray-400 line-through">
                    {formatCurrencyShort(
                      breakdown.deliveryType === 'home'
                        ? config.delivery.homeDelivery.charge
                        : config.delivery.trainDelivery.charge
                    )}
                  </span>
                  <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider border border-emerald-100">FREE</span>
                </>
              ) : (
                <span className="text-navy-900 font-bold">{getDeliveryChargeText(breakdown)}</span>
              )}
            </div>
          </div>

          {/* Savings Highlight */}
          {savings > 0 && (
            <div className="flex items-center justify-between text-sm text-emerald-700 font-bold bg-emerald-50/80 p-3 rounded-xl border border-emerald-100 dashed-border">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-emerald-600" weight="fill" />
                <span>Total Savings</span>
              </div>
              <span>-{formatCurrencyShort(savings)}</span>
            </div>
          )}
        </div>
      )}

      {/* Divider with cutouts */}
      <div className="relative h-px bg-gray-200 my-6">
        <div className="absolute left-0 -top-1.5 h-3 w-3 rounded-full bg-white border border-gray-200 -ml-1.5"></div>
        <div className="absolute right-0 -top-1.5 h-3 w-3 rounded-full bg-white border border-gray-200 -mr-1.5"></div>
      </div>

      {/* Total */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
           <span className="text-gray-900 font-bold text-lg">Grand Total</span>
           <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Inc. all taxes</span>
        </div>
        <span className="text-navy-900 font-display text-3xl font-bold tracking-tight">
          {formatCurrencyShort(breakdown.total)}
        </span>
      </div>

      {/* Trust Badges */}
      <div className="flex items-center justify-center gap-4 py-2 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
         <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-navy-900">
            <ShieldCheck size={16} weight="fill" className="text-emerald-500" />
            <span>Secure Checkout</span>
         </div>
         <div className="h-3 w-px bg-gray-300"></div>
         <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-navy-900">
            <CheckCircle size={16} weight="fill" className="text-blue-500" />
            <span>Verified Kitchen</span>
         </div>
      </div>

      {/* Free Delivery Success Message */}
      {showFreeDeliveryMessage && freeDeliveryMessage && (
        <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 p-4 text-sm text-emerald-800 border border-emerald-100 shadow-sm animate-pulse-soft">
          <div className="p-1.5 bg-white rounded-full shadow-sm">
             <Tag className="h-4 w-4 text-emerald-500" weight="fill" />
          </div>
          <p className="font-bold">{freeDeliveryMessage}</p>
        </div>
      )}
    </div>
  )
}

/**
 * Compact bill display (for cart drawer, etc.)
 */
export function BillBreakdownCompact({ breakdown }: { breakdown: BillBreakdownType }) {
  return (
    <div className="space-y-2">
      {/* Subtotal */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>Subtotal</span>
        <span>{formatCurrencyShort(breakdown.subtotal)}</span>
      </div>

      {/* Delivery */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>Delivery</span>
        <span className={breakdown.deliveryWaived ? 'font-semibold text-green-600' : ''}>
          {getDeliveryChargeText(breakdown)}
        </span>
      </div>

      {/* Total */}
      <div className="border-t border-gray-200 pt-2">
        <div className="flex items-center justify-between font-bold text-gray-900">
          <span>Total</span>
          <span className="text-primary-600">{formatCurrencyShort(breakdown.total)}</span>
        </div>
      </div>
    </div>
  )
}

/**
 * Bill summary card (for checkout page)
 */
export function BillSummaryCard({
  breakdown,
  className = '',
}: {
  breakdown: BillBreakdownType
  className?: string
}) {
  return (
    <div className={`rounded-3xl border border-gray-100 bg-white p-8 shadow-card ${className}`}>
      <h3 className="mb-6 font-display text-xl font-bold text-gray-900">Order Summary</h3>
      <BillBreakdown breakdown={breakdown} />
    </div>
  )
}
