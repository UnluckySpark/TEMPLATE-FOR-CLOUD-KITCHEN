/**
 * EmptyStates Component
 * Collection of premium empty state screens with illustrations
 */

import { ShoppingBag, MagnifyingGlass, SmileySad } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'

interface EmptyStateProps {
  type: 'cart' | 'search' | 'history'
  title?: string
  message?: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

interface EmptyStateContent {
  icon: any
  defaultTitle: string
  defaultMessage: string
  defaultAction: string
  link?: string
}

export function EmptyState({ 
  type, 
  title, 
  message, 
  actionLabel, 
  onAction,
  className = '' 
}: EmptyStateProps) {
  
  const content: Record<string, EmptyStateContent> = {
    cart: {
      icon: ShoppingBag,
      defaultTitle: "Your cart is hungry!",
      defaultMessage: "Looks like you haven't added anything yet. Explore our menu to find something delicious.",
      defaultAction: "Browse Menu",
      link: "/menu"
    },
    search: {
      icon: MagnifyingGlass,
      defaultTitle: "No dishes found",
      defaultMessage: "We couldn't find what you're looking for. Try searching for 'Biryani', 'Paneer', or 'Thali'.",
      defaultAction: "Clear Search",
    },
    history: {
      icon: SmileySad,
      defaultTitle: "No orders yet",
      defaultMessage: "You haven't placed any orders with us yet. Your culinary journey begins with a single click!",
      defaultAction: "Start Ordering",
      link: "/menu"
    }
  }

  const { icon: Icon, defaultTitle, defaultMessage, defaultAction, link } = content[type]

  return (
    <div className={`flex flex-col items-center justify-center py-16 px-4 text-center ${className}`}>
      {/* Illustration Circle */}
      <div className="relative mb-8 group">
         <div className="absolute inset-0 bg-coral-500/10 rounded-full blur-2xl transform scale-150 group-hover:scale-175 transition-transform duration-700" />
         <div className="relative h-40 w-40 bg-gradient-to-br from-white to-gray-50 rounded-full shadow-xl shadow-navy-900/5 flex items-center justify-center border border-white">
            <Icon size={64} weight="duotone" className="text-navy-900/80 group-hover:scale-110 transition-transform duration-500 group-hover:rotate-12" />
            
            {/* Decorative elements */}
            <div className="absolute top-8 right-8 h-3 w-3 bg-coral-500 rounded-full animate-bounce [animation-delay:0.2s]" />
            <div className="absolute bottom-10 left-8 h-2 w-2 bg-navy-900 rounded-full animate-bounce [animation-delay:0.5s]" />
         </div>
      </div>

      <h3 className="font-display text-2xl font-bold text-navy-900 mb-3 tracking-tight">
        {title || defaultTitle}
      </h3>
      
      <p className="text-gray-500 max-w-sm mb-8 leading-relaxed text-lg">
        {message || defaultMessage}
      </p>

      {onAction ? (
        <button 
          onClick={onAction}
          className="group relative overflow-hidden rounded-full bg-navy-900 px-8 py-3.5 text-white font-bold shadow-lg shadow-navy-900/20 transition-all hover:bg-navy-800 hover:-translate-y-1 hover:shadow-xl active:scale-95"
        >
          <span className="relative z-10">{actionLabel || defaultAction}</span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
        </button>
      ) : link ? (
        <Link 
          to={link}
          className="group relative overflow-hidden rounded-full bg-navy-900 px-8 py-3.5 text-white font-bold shadow-lg shadow-navy-900/20 transition-all hover:bg-navy-800 hover:-translate-y-1 hover:shadow-xl active:scale-95"
        >
           <span className="relative z-10">{actionLabel || defaultAction}</span>
           <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
        </Link>
      ) : null}
    </div>
  )
}
