import React, { useState, useRef } from 'react'
import { Plus, Minus, Star, CaretLeft, CaretRight, Fire } from '@phosphor-icons/react'
import type { MenuItem } from '../../types/menu'
import { useCart } from '../../context'
import { useToast } from '../../context/ToastContext'
import { menuItemToCartItem } from '../../types/cart'
import { formatCurrencyShort } from '../../utils/billCalculator'
import { getFallbackImage, getProxiedImageUrl } from '../../utils/imageUtils'

interface MenuCardProps {
  item: MenuItem
  className?: string
  onAddToCart?: (item: MenuItem) => void
  variant?: 'standard' | 'featured' | 'compact'
}

function VegNonVegMark({ type }: { type: 'veg' | 'nonveg' | 'vegan' | 'eggetarian' | string }) {
  const isVeg = type === 'veg' || type === 'vegan'
  const color = isVeg ? 'border-emerald-600 text-emerald-600' : 'border-rose-600 text-rose-600'
  const dotColor = isVeg ? 'bg-emerald-600' : 'bg-rose-600'
  
  return (
    <div className={`flex h-4 w-4 items-center justify-center border-[1.5px] ${color} rounded-[4px] flex-shrink-0`} title={isVeg ? "Vegetarian" : "Non-Vegetarian"}>
      <div className={`h-2 w-2 rounded-full ${dotColor}`} />
    </div>
  )
}

export function MenuCard({ item, className = '', onAddToCart, variant = 'standard' }: MenuCardProps) {
  const { cart, addItem, updateQuantity, removeItem, isLoading } = useCart()
  const { showToast } = useToast()
  const [imageError, setImageError] = useState(false)
  
  const primaryCategory = item.categories[0] || 'general'
  const fallbackImage = getFallbackImage(item.name, primaryCategory)
  const imageSource = !imageError && item.imageUrl ? getProxiedImageUrl(item.imageUrl) : fallbackImage

  const cartItem = !isLoading ? cart.items.find(i => i.id === item.id) : null
  const quantityInCart = cartItem?.quantity || 0

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation()
    const newCartItem = menuItemToCartItem(item)
    addItem(newCartItem)
    onAddToCart?.(item)
    showToast(`Added ${item.name} to cart`, 'success')
  }

  const handleIncrement = (e: React.MouseEvent) => {
// ... existing code ...
    e.stopPropagation()
    if (cartItem) {
      updateQuantity(item.id, cartItem.quantity + 1)
    } else {
      handleAddToCart(e)
    }
  }

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (cartItem) {
      if (cartItem.quantity > 1) {
        updateQuantity(item.id, cartItem.quantity - 1)
      } else {
        removeItem(item.id)
      }
    }
  }

  // Common Action Button Component
  const ActionButton = () => (
    quantityInCart > 0 ? (
      <div className={`flex items-center bg-white rounded-full shadow-md border border-gray-100 overflow-hidden ${variant === 'compact' ? 'h-11' : 'h-11'}`}>
        <button
          onClick={handleDecrement}
          disabled={!item.available}
          className="flex items-center justify-center h-full w-11 hover:bg-gray-50 text-navy-900 transition-all hover:bg-gray-100 active:scale-90 active:bg-gray-200"
        >
          <Minus size={16} weight="bold" />
        </button>
        <span className="font-bold text-navy-900 min-w-[1.5rem] text-center text-sm animate-fade-in key={quantityInCart}">{quantityInCart}</span>
        <button
          onClick={handleIncrement}
          disabled={!item.available}
          className="flex items-center justify-center h-full w-11 hover:bg-gray-50 text-navy-900 transition-all hover:bg-gray-100 active:scale-90 active:bg-gray-200"
        >
          <Plus size={16} weight="bold" />
        </button>
      </div>
    ) : (
      <button
        onClick={handleAddToCart}
        disabled={!item.available}
        className={`relative overflow-hidden group/btn bg-navy-900 text-white shadow-lg shadow-navy-900/20 hover:shadow-navy-900/30 transition-all active:scale-95 disabled:opacity-50 disabled:shadow-none ${
          variant === 'compact' ? 'rounded-full min-h-[2.75rem] min-w-[2.75rem] p-3' : 'rounded-full px-5 py-3 min-h-[2.75rem]'
        }`}
      >
        <div className="relative z-10 flex items-center justify-center gap-2">
          {variant === 'compact' ? (
            <Plus size={18} weight="bold" />
          ) : (
            <>
              <span className="font-bold text-sm tracking-wide uppercase">Add</span>
              <Plus size={16} weight="bold" />
            </>
          )}
        </div>
      </button>
    )
  )

  // --- VARIANT 1: COMPACT (Horizontal, List View) ---
  if (variant === 'compact') {
    return (
      <div className={`group flex items-center gap-4 p-3 rounded-2xl bg-white border border-gray-100 hover:border-coral-100 shadow-sm hover:shadow-md transition-all duration-300 ${className}`}>
        {/* Thumbnail */}
        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-gray-50">
           <img
            src={imageSource}
            alt={item.name}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 ${!item.available ? 'grayscale' : ''}`}
            onError={() => setImageError(true)}
          />
        </div>
        
        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <VegNonVegMark type={primaryCategory} />
            <h3 className="font-display font-bold text-navy-900 truncate group-hover:text-coral-600 transition-colors">{item.name}</h3>
          </div>
          <div className="flex items-center gap-2 text-sm text-navy-900 font-bold">
            {formatCurrencyShort(item.price)}
          </div>
        </div>

        {/* Action */}
        <div className="flex-shrink-0">
          <ActionButton />
        </div>
      </div>
    )
  }

  // --- VARIANT 2: FEATURED (Large, Highlighted) ---
  if (variant === 'featured') {
    return (
      <div className={`group relative flex flex-col md:flex-row overflow-hidden rounded-3xl bg-white shadow-card hover:shadow-xl transition-all duration-500 border border-gray-100 ${className}`}>
        {/* Large Image Side */}
        <div className="relative h-64 md:h-full md:w-1/2 overflow-hidden">
          <div className="absolute top-4 left-4 z-20">
             <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm text-coral-600 border border-coral-100">
               <Fire size={16} weight="fill" className="animate-pulse-soft" />
               <span className="text-xs font-bold uppercase tracking-wider">Chef's Choice</span>
             </div>
          </div>
          <img
            src={imageSource}
            alt={item.name}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${!item.available ? 'grayscale' : ''}`}
            onError={() => setImageError(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent md:bg-gradient-to-r" />
        </div>

        {/* Content Side */}
        <div className="flex flex-1 flex-col justify-center p-6 md:p-8 relative">
           <div className="mb-2 flex items-center gap-2">
             <VegNonVegMark type={primaryCategory} />
             {item.popular && <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500 bg-amber-50 px-2 py-0.5 rounded-md">Best Seller</span>}
           </div>

           <h3 className="font-display text-2xl md:text-3xl font-bold text-navy-900 mb-2 group-hover:text-coral-600 transition-colors leading-tight">
             {item.name}
           </h3>
           <p className="text-gray-500 font-sans leading-relaxed mb-6 line-clamp-3 md:line-clamp-none">
             {item.description}
           </p>

           <div className="mt-auto flex items-center justify-between">
             <div className="flex flex-col">
               <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Price</span>
               <span className="text-2xl font-bold text-navy-900">{formatCurrencyShort(item.price)}</span>
             </div>
             <div className="scale-110 origin-right">
               <ActionButton />
             </div>
           </div>
        </div>
      </div>
    )
  }

  // --- VARIANT 3: STANDARD (Default Vertical Card) ---
  return (
    <div
      className={`group relative flex flex-col h-full rounded-[2rem] bg-white transition-all duration-300 hover:-translate-y-2 hover:shadow-xl shadow-card border border-gray-100 hover:border-coral-100/50 ${className}`}
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-[2rem] isolation-auto transform-gpu">
        {/* Floating Badges */}
        <div className="absolute left-4 top-4 z-10 flex flex-col gap-2 items-start">
          {item.popular && (
             <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-coral-600 shadow-sm backdrop-blur-md border border-coral-100/50">
               <Star weight="fill" size={12} /> Popular
             </span>
          )}
        </div>

        {/* Sold Out Overlay */}
        {!item.available && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-navy-900/60 backdrop-blur-[2px] text-white">
            <span className="font-display text-lg font-bold tracking-wider uppercase">Sold Out</span>
          </div>
        )}

        <img
          src={imageSource}
          alt={item.name}
          loading="lazy"
          className={`h-full w-full object-cover transition-all duration-700 will-change-transform group-hover:scale-110 group-hover:brightness-110 ${!item.available ? 'grayscale opacity-50' : ''}`}
          onError={() => setImageError(true)}
        />
        
        {/* Premium Gradient Overlay for Depth & Text Contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-50" />
        
        {/* Subtle Vignette */}
        <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded-t-[2rem] pointer-events-none" />
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-5 relative z-10 bg-white rounded-b-[2rem] -mt-4">
        {/* Decorative overlap curve */}
        <div className="absolute -top-6 left-0 right-0 h-6 bg-white rounded-t-[2rem]" />

        <div className="flex justify-between items-start mb-2 relative z-10">
           <h3 className="font-display text-lg font-bold text-navy-900 leading-snug line-clamp-2 group-hover:text-coral-600 transition-colors pr-2">
             {item.name}
           </h3>
           <div className="mt-1">
             <VegNonVegMark type={primaryCategory} />
           </div>
        </div>

        <p className="text-sm text-gray-500 line-clamp-2 mb-4 font-sans leading-relaxed">
          {item.description}
        </p>

        <div className="mt-auto pt-4 flex items-end justify-between border-t border-gray-50">
          <div>
            <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Price</span>
            <span className="font-display text-xl font-bold text-navy-900">
              {formatCurrencyShort(item.price)}
            </span>
          </div>
          <ActionButton />
        </div>
      </div>
    </div>
  )
}

export function MenuCardSkeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`skeleton flex h-full flex-col rounded-[2rem] border border-gray-100 bg-white p-0 shadow-sm overflow-hidden ${className}`}
    >
      <div className="aspect-[4/3] bg-gray-200" />
      <div className="p-6 relative">
        <div className="absolute -top-6 left-0 right-0 h-6 bg-white rounded-t-[2rem]" />
        <div className="mb-4 space-y-2 relative z-10">
           <div className="flex justify-between">
             <div className="h-6 w-3/4 rounded-md bg-gray-200" />
             <div className="h-4 w-4 rounded bg-gray-200" />
           </div>
           <div className="h-3 w-full rounded bg-gray-200" />
           <div className="h-3 w-2/3 rounded bg-gray-200" />
        </div>
        <div className="mt-auto flex items-end justify-between pt-4 border-t border-gray-50">
          <div className="h-8 w-16 rounded-md bg-gray-200" />
          <div className="h-10 w-24 rounded-full bg-gray-200" />
        </div>
      </div>
    </div>
  )
}

export function MenuGrid({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={`grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 ${className}`}
    >
      {children}
    </div>
  )
}

export function MenuRow({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  const scrollRef = useRef<HTMLDivElement>(null)

  // Infinite scroll effect helper
  const items = React.Children.toArray(children)
  const infiniteItems = items.length > 4 ? [...items, ...items] : items

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const container = scrollRef.current
      const cardWidth = 320 
      const gap = 24 
      const scrollAmount = cardWidth + gap
      
      container.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      })
    }
  }

  return (
    <div className="relative group/slider">
      <button
        onClick={() => scroll('left')}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-20 -ml-5 h-12 w-12 rounded-full bg-white shadow-xl border border-gray-100 text-navy-900 flex items-center justify-center opacity-0 group-hover/slider:opacity-100 transition-all hover:scale-110 hover:border-coral-200 hover:text-coral-600 active:scale-95 hidden md:flex"
        aria-label="Scroll left"
      >
        <CaretLeft size={20} weight="bold" />
      </button>

      <button
        onClick={() => scroll('right')}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-20 -mr-5 h-12 w-12 rounded-full bg-white shadow-xl border border-gray-100 text-navy-900 flex items-center justify-center opacity-0 group-hover/slider:opacity-100 transition-all hover:scale-110 hover:border-coral-200 hover:text-coral-600 active:scale-95 hidden md:flex"
        aria-label="Scroll right"
      >
        <CaretRight size={20} weight="bold" />
      </button>

      <div
        ref={scrollRef}
        className={`no-scrollbar flex items-stretch gap-6 overflow-x-auto scroll-smooth py-8 px-4 -mx-4 ${className}`}
      >
        {infiniteItems.map((child, index) => (
          <div key={index} className="w-[280px] sm:w-[300px] flex-shrink-0 transition-transform duration-300">
            {child}
          </div>
        ))}
        <div className="w-1 flex-shrink-0" />
      </div>
    </div>
  )
}