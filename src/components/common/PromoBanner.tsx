import { useState, useEffect } from 'react'
import { X, Megaphone, Info, AlertTriangle, CheckCircle } from 'lucide-react'
import { useConfig } from '../../context'

export function PromoBanner() {
  const { config } = useConfig()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(true)

  const activePromotions = config.promotions?.filter(p => p.enabled) || []

  // Auto-rotate promotions if multiple
  useEffect(() => {
    if (activePromotions.length <= 1) return

    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % activePromotions.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [activePromotions.length])

  if (!isVisible || activePromotions.length === 0) return null

  const promo = activePromotions[currentIndex]

  const icons = {
    info: <Info className="h-5 w-5" />,
    warning: <AlertTriangle className="h-5 w-5" />,
    success: <CheckCircle className="h-5 w-5" />,
    alert: <Megaphone className="h-5 w-5" />,
  }

  const colors = {
    info: 'bg-blue-600 text-white',
    warning: 'bg-orange-500 text-white',
    success: 'bg-green-600 text-white',
    alert: 'bg-primary-600 text-white',
  }

  return (
    <div className={`relative overflow-hidden ${colors[promo.type]} shadow-lg transition-all duration-500`}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')]" />
      
      <div className="relative mx-auto flex max-w-[1920px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-1 items-center justify-center gap-3 text-center sm:text-left">
          <span className="animate-bounce hidden sm:block">{icons[promo.type]}</span>
          <p className="font-medium text-sm sm:text-base">
            {promo.message}
            {promo.link && (
              <a 
                href={promo.link} 
                className="ml-2 font-bold underline decoration-2 underline-offset-2 hover:opacity-80"
              >
                {promo.linkText || 'Learn more'} &rarr;
              </a>
            )}
          </p>
        </div>
        
        <button
          onClick={() => setIsVisible(false)}
          className="ml-4 rounded-full p-1 hover:bg-black/20 focus:outline-none"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Progress Bar (if rotating) */}
      {activePromotions.length > 1 && (
        <div className="absolute bottom-0 left-0 h-1 bg-white/30 w-full">
           <div 
             className="h-full bg-white/60 transition-all duration-100 ease-linear"
             style={{ width: `${((currentIndex + 1) / activePromotions.length) * 100}%` }} 
           />
        </div>
      )}
    </div>
  )
}
