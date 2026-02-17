import { ArrowRight } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { useConfig } from '../../context/ConfigContext'

interface PlatformCardsProps {
  className?: string
}

export function PlatformCards({ className = '' }: PlatformCardsProps) {
  const { config } = useConfig()
  const platforms = config.platforms || {}

  return (
    <div className={`grid grid-cols-2 gap-3 sm:gap-4 md:gap-6 md:grid-cols-2 lg:grid-cols-4 ${className}`}>
      {/* 1. WhatsApp Direct (Styled same as partners) */}
      <Link
        to="/menu"
        className="group relative flex flex-col items-center rounded-2xl sm:rounded-3xl border border-gray-100 bg-white p-4 sm:p-6 md:p-8 text-center shadow-card transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-gray-200 overflow-hidden"
      >
        {/* Hover Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <div className="relative z-10 flex flex-col h-full items-center">
          <div className="mb-3 sm:mb-4 md:mb-6 flex h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20 items-center justify-center rounded-xl sm:rounded-2xl bg-white shadow-sm border border-gray-50 p-2 sm:p-3 md:p-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
            <img src="/WhatsApp.svg" alt="WhatsApp" className="h-full w-full object-contain" />
          </div>

          <h3 className="mb-1 sm:mb-2 text-sm sm:text-lg md:text-xl font-display font-bold text-navy-900 line-clamp-1">Direct WhatsApp</h3>
          <p className="mb-3 sm:mb-4 md:mb-6 text-xs sm:text-sm text-gray-500 font-medium line-clamp-2">Best prices & custom orders</p>

          <div className="mt-auto opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 hidden sm:block">
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-navy-900 border-b-2 border-navy-900 pb-0.5">
              Order Now <ArrowRight weight="bold" className="w-3 h-3 sm:w-4 sm:h-4" />
            </span>
          </div>
        </div>
      </Link>

      {/* 2. SECONDARY: Partner Platforms (Clean & Professional) */}
      {Object.entries(platforms).map(([key, platform]) => {
        if (!platform.enabled) return null
        const isUrl = platform.icon.startsWith('http') || platform.icon.startsWith('/')

        return (
          <a
            key={key}
            href={platform.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex flex-col items-center rounded-2xl sm:rounded-3xl border border-gray-100 bg-white p-4 sm:p-6 md:p-8 text-center shadow-card transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-gray-200 overflow-hidden"
          >
            {/* Hover Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

            <div className="relative z-10 flex flex-col h-full items-center">
              <div className="mb-3 sm:mb-4 md:mb-6 flex h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20 items-center justify-center rounded-xl sm:rounded-2xl bg-white shadow-sm border border-gray-50 p-2 sm:p-3 md:p-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
                {isUrl ? (
                  <img src={platform.icon} alt={platform.name} className="h-full w-full object-contain" />
                ) : (
                  <div className="h-8 w-8 sm:h-10 sm:w-10 bg-gray-200 rounded-full" />
                )}
              </div>

              <h3 className="mb-1 sm:mb-2 text-sm sm:text-lg md:text-xl font-display font-bold text-navy-900 line-clamp-1">{platform.name}</h3>
              <p className="mb-3 sm:mb-4 md:mb-6 text-xs sm:text-sm text-gray-500 font-medium line-clamp-2">Official Partner</p>

              <div className="mt-auto opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 hidden sm:block">
                <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-navy-900 border-b-2 border-navy-900 pb-0.5">
                  Order Now <ArrowRight weight="bold" className="w-3 h-3 sm:w-4 sm:h-4" />
                </span>
              </div>
            </div>
          </a>
        )
      })}
    </div>
  )
}
