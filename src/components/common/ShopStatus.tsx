import { useState, useEffect } from 'react'
import { useConfig } from '../../context'
import { isShopOpen } from '../../utils/timeUtils'

interface ShopStatusProps {
  variant?: 'default' | 'compact' | 'ghost'
}

export function ShopStatus({ variant = 'default' }: ShopStatusProps) {
  const { config } = useConfig()
  
  // Local state to force re-render every minute
  const [, setTick] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setTick(t => t + 1)
    }, 60000) // Update every minute

    return () => clearInterval(timer)
  }, [])
  
  // Check if the feature is enabled in config
  if (config.features?.showShopStatus === false) {
    return null
  }

  const { state, statusText } = isShopOpen(config.business)

  const styles = {
    open: {
      bg: 'bg-white',
      text: 'text-navy-900',
      dot: 'bg-emerald-500',
      shadow: 'shadow-[0_4px_20px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/20',
      label: 'Live'
    },
    closed: {
      bg: 'bg-white',
      text: 'text-navy-900',
      dot: 'bg-coral-500',
      shadow: 'shadow-[0_4px_20px_rgba(230,85,64,0.15)] ring-1 ring-coral-500/20',
      label: 'Offline'
    },
    'closing-soon': {
      bg: 'bg-white',
      text: 'text-navy-900',
      dot: 'bg-amber-500',
      shadow: 'shadow-[0_4px_20px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/20',
      label: 'Closing'
    },
  }

  const currentStyle = styles[state]
  const isCompact = variant === 'compact'
  const isGhost = variant === 'ghost'

  return (
    <div 
      className={`inline-flex items-center transition-all duration-500 ${currentStyle.text} ${
        isGhost 
          ? 'gap-2 px-1 text-[10px] font-bold' 
          : isCompact
          ? `${currentStyle.bg} ${currentStyle.shadow} gap-2 rounded-lg px-2.5 py-1 text-[9px] font-black`
          : `${currentStyle.bg} ${currentStyle.shadow} gap-3 rounded-full px-4 py-2 text-[10px] font-extrabold`
      } uppercase tracking-[0.1em]`}
    >
      <span className={`relative flex ${isCompact || isGhost ? 'h-1.5 w-1.5' : 'h-2 w-2'}`}>
        <span 
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${currentStyle.dot}`} 
        />
        <span 
          className={`relative inline-flex h-full w-full rounded-full ${currentStyle.dot}`} 
        />
      </span>
      <div className="flex items-center gap-2">
        {!isCompact && !isGhost && (
          <>
            <span className="opacity-40">{currentStyle.label}</span>
            <span className="w-px h-3 bg-navy-900/10" />
          </>
        )}
        <span>{statusText}</span>
      </div>
    </div>
  )
}
