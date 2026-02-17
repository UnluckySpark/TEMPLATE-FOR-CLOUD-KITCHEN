import { useState } from 'react'
import { Minus, Plus, Trash, NotePencil } from '@phosphor-icons/react'
import type { CartItem as CartItemType } from '../../types/cart'
import { useCart } from '../../context'
import { formatCurrencyShort } from '../../utils/billCalculator'
import { getProxiedImageUrl } from '../../utils/imageUtils'

interface CartItemProps {
  /**
   * Cart item data
   */
  item: CartItemType

  /**
   * Show notes input
   */
  showNotes?: boolean

  /**
   * Compact mode (smaller size)
   */
  compact?: boolean

  /**
   * Additional CSS classes
   */
  className?: string
}

/**
 * Helper to render the authentic Indian Veg/Non-Veg mark
 */
function VegNonVegMark({ type }: { type: string }) {
  const isVeg = type === 'veg' || type === 'vegan'
  const color = isVeg ? 'border-green-600 text-green-600' : 'border-rose-600 text-rose-600'
  const dotColor = isVeg ? 'bg-green-600' : 'bg-rose-600'
  
  return (
    <div className={`flex h-4 w-4 items-center justify-center border-[1.5px] ${color} rounded-[2px] flex-shrink-0 mt-1`}>
      <div className={`h-2 w-2 rounded-full ${dotColor}`} />
    </div>
  )
}

/**
 * Cart item row with quantity controls and notes input
 */
export function CartItem({
  item,
  showNotes = true,
  compact = false,
  className = '',
}: CartItemProps) {
  const { updateQuantity, updateNotes, removeItem } = useCart()
  const [showNotesInput, setShowNotesInput] = useState(!!item.specialNotes)
  const [localNotes, setLocalNotes] = useState(item.specialNotes || '')

  const handleDecrease = () => {
    if (item.quantity > 1) {
      updateQuantity(item.id, item.quantity - 1)
    } else {
      if (confirm('Remove this item from cart?')) {
        removeItem(item.id)
      }
    }
  }

  const handleIncrease = () => {
    updateQuantity(item.id, item.quantity + 1)
  }

  const handleNotesChange = (notes: string) => {
    setLocalNotes(notes)
    updateNotes(item.id, notes)
  }

  const handleRemove = () => {
    if (confirm('Remove this item from cart?')) {
      removeItem(item.id)
    }
  }

  const primaryCategory = item.categories?.[0] || 'general'
  const itemTotal = item.price * item.quantity

  if (compact) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        {item.imageUrl && (
          <img src={getProxiedImageUrl(item.imageUrl)} alt={item.name} className="h-16 w-16 rounded-xl object-cover" />
        )}
        <div className="flex-1">
          <h4 className="line-clamp-1 font-bold text-navy-900">{item.name}</h4>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-sm text-gray-500">{formatCurrencyShort(item.price)}</span>
            <span className="text-gray-300">×</span>
            <span className="text-sm font-bold text-navy-900">{item.quantity}</span>
          </div>
        </div>
        <div className="font-bold text-navy-900">{formatCurrencyShort(itemTotal)}</div>
      </div>
    )
  }

  return (
    <div className={`rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:shadow-md ${className}`}>
      <div className="flex gap-4">
        {/* Image */}
        {item.imageUrl && (
          <div className="relative flex-shrink-0">
            <img
              src={getProxiedImageUrl(item.imageUrl)}
              alt={item.name}
              className="h-24 w-24 rounded-lg object-cover shadow-sm border border-gray-100"
            />
          </div>
        )}

        {/* Details */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Name & Remove */}
          <div className="mb-2 flex items-start justify-between gap-2">
            <div className="flex gap-2 items-start">
               <div className="mt-1">
                 <VegNonVegMark type={primaryCategory} />
               </div>
               <h3 className="text-base font-bold text-navy-900 line-clamp-2 font-display leading-tight">{item.name}</h3>
            </div>
            <button
              onClick={handleRemove}
              className="group flex-shrink-0 rounded-lg p-3 text-gray-300 transition-all hover:bg-red-50 hover:text-red-500 min-h-[2.75rem] min-w-[2.75rem]"
              title="Remove item"
            >
              <Trash className="h-5 w-5" />
            </button>
          </div>

          {/* Controls */}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-y-3 gap-x-2">
            <div className="text-base font-bold text-coral-500">
              {formatCurrencyShort(item.price)}
            </div>

            <div className="flex items-center gap-3 ml-auto sm:ml-0">
              {/* Cleaner Quantity Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDecrease}
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-gray-200 bg-white text-navy-700 transition-all hover:border-coral-200 hover:text-coral-600 active:scale-95"
                >
                  <Minus className="h-4 w-4" weight="bold" />
                </button>

                <span className="w-8 text-center font-bold text-navy-900">{item.quantity}</span>

                <button
                  onClick={handleIncrease}
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-gray-200 bg-white text-navy-700 transition-all hover:border-coral-200 hover:text-coral-600 active:scale-95"
                >
                  <Plus className="h-4 w-4" weight="bold" />
                </button>
              </div>

              <div className="text-base font-extrabold text-navy-900 w-16 text-right hidden xs:block">
                {formatCurrencyShort(itemTotal)}
              </div>
            </div>
          </div>

          {/* Notes */}
          {showNotes && (
            <div className="pt-4 mt-2">
              {!showNotesInput ? (
                <button
                  onClick={() => setShowNotesInput(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-coral-500 transition-colors uppercase tracking-wider"
                >
                  <NotePencil className="h-4 w-4" />
                  <span>Add Instructions</span>
                </button>
              ) : (
                <div className="relative">
                  <input
                    type="text"
                    value={localNotes}
                    onChange={e => handleNotesChange(e.target.value)}
                    placeholder="e.g., Extra spicy..."
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-navy-900 focus:border-coral-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-coral-500/10 transition-all placeholder:text-gray-400"
                    maxLength={100}
                    autoFocus
                  />
                  {localNotes && (
                    <button
                      onClick={() => {
                        setLocalNotes('')
                        updateNotes(item.id, '')
                        setShowNotesInput(false)
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-red-400 hover:text-red-600"
                    >
                      Clear
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

import { ShoppingBag } from '@phosphor-icons/react'

/**
 * Empty cart state
 */
export function EmptyCart({ onBrowseMenu }: { onBrowseMenu?: () => void }) {
// ... same as before ...
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-coral-500/10 rounded-full blur-2xl transform scale-150"></div>
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-cream-50 shadow-soft ring-1 ring-navy-900/5">
          <ShoppingBag size={48} weight="duotone" className="text-coral-500" />
        </div>
      </div>
      
      <h3 className="mb-3 font-display text-2xl font-bold text-navy-900">Your cart is empty</h3>
      <p className="mb-8 max-w-sm text-navy-800/60 leading-relaxed">
        Looks like you haven't made your choice yet. Explore our menu to find delicious home-style meals.
      </p>
      
      {onBrowseMenu && (
        <button 
          onClick={onBrowseMenu} 
          className="btn inline-flex items-center justify-center rounded-full bg-navy-900 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-navy-900/20 transition-all hover:bg-navy-800 hover:-translate-y-0.5 active:scale-95"
        >
          Explore Menu
        </button>
      )}
    </div>
  )
}
