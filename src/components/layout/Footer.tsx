import { FacebookLogo, InstagramLogo, Envelope, Phone, MapPin, Heart } from '@phosphor-icons/react'
import { useConfig } from '../../context'
import { Link } from 'react-router-dom'

export function Footer() {
  const currentYear = new Date().getFullYear()
  const { config } = useConfig()

  return (
    <footer className="bg-white pt-12 sm:pt-16 md:pt-20 pb-6 sm:pb-8 md:pb-10 border-t border-gray-100">
      <div className="mx-auto max-w-[1920px] px-4 sm:px-6 lg:px-12">
        <div className="grid gap-8 sm:gap-10 md:gap-12 lg:grid-cols-12 border-b border-gray-100 pb-8 sm:pb-10 md:pb-12">
          {/* Brand Section - 4 Cols */}
          <div className="lg:col-span-4 space-y-4 sm:space-y-6">
            <Link to="/" className="inline-block outline-none">
              <span className="font-display text-xl sm:text-2xl font-black tracking-tighter text-navy-900">
                CAMELLIA
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed font-medium max-w-xs">
              {config.business.tagline || config.business.description}
            </p>
            <div className="flex gap-3">
              {config.business.socialMedia?.facebook && (
                <a
                  href={config.business.socialMedia.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-white p-2.5 text-navy-700 transition-all hover:bg-coral-50 hover:text-coral-600 hover:border-coral-200 border border-gray-200 shadow-sm"
                  aria-label="Facebook"
                >
                  <FacebookLogo size={20} weight="fill" />
                </a>
              )}
              {config.business.socialMedia?.instagram && (
                <a
                  href={config.business.socialMedia.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-white p-2.5 text-navy-700 transition-all hover:bg-coral-50 hover:text-coral-600 hover:border-coral-200 border border-gray-200 shadow-sm"
                  aria-label="Instagram"
                >
                  <InstagramLogo size={20} weight="fill" />
                </a>
              )}
            </div>
          </div>

          {/* Spacer - 1 Col */}
          <div className="hidden lg:block lg:col-span-1" />

          {/* Links Section - 7 Cols split into 3 lists */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {/* Nav */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4 sm:mb-6">Explore</h4>
              <ul className="space-y-3 sm:space-y-4 text-xs sm:text-sm font-bold text-navy-900">
                <li><Link to="/" className="hover:text-coral-500 transition-colors">Home</Link></li>
                <li><Link to="/tiffin" className="hover:text-coral-500 transition-colors">Tiffins</Link></li>
                <li><Link to="/menu" className="hover:text-coral-500 transition-colors">Menu</Link></li>
              </ul>
            </div>

            {/* Contact */}
            <div className="sm:col-span-1 md:col-span-1">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4 sm:mb-6">Contact</h4>
              <ul className="space-y-3 sm:space-y-4 text-xs sm:text-sm font-bold text-navy-900">
                <li className="flex items-center gap-2">
                  <Phone size={14} weight="bold" className="text-coral-500 flex-shrink-0 sm:w-4 sm:h-4" />
                  <a href={`tel:+${config.business.whatsappNumber}`} className="break-all hover:text-coral-500 transition-colors">+{config.business.whatsappNumber}</a>
                </li>
                <li className="flex items-center gap-2">
                  <Envelope size={14} weight="bold" className="text-coral-500 flex-shrink-0 sm:w-4 sm:h-4" />
                  <a href={`mailto:${config.business.email}`} className="break-all hover:text-coral-500 transition-colors">{config.business.email}</a>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin size={14} weight="bold" className="text-coral-500 flex-shrink-0 mt-0.5 sm:w-4 sm:h-4" />
                  <span className="leading-relaxed break-words max-w-[200px]">{config.business.address}</span>
                </li>
              </ul>
            </div>

            {/* Hours */}
            <div className="sm:col-span-2 md:col-span-1">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4 sm:mb-6">Open Hours</h4>
              <div className="space-y-2 sm:space-y-3 text-xs sm:text-sm font-bold text-navy-900">
                {config.business.hours ? (
                  Object.entries(config.business.hours).map(([day, hours]) => (
                    <div key={day} className="flex flex-col gap-0.5">
                      <span className="text-navy-900">{day}</span>
                      <span className="text-[10px] sm:text-xs font-medium text-gray-500 tracking-wide">{hours}</span>
                    </div>
                  ))
                ) : (
                  <span className="text-navy-900">Open Daily</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-6 sm:mt-8 flex flex-col md:flex-row justify-between items-center gap-3 sm:gap-4 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-gray-400">
          <p className="text-center md:text-left">© {currentYear} {config.business.name}. All rights reserved.</p>
          <div className="flex items-center gap-1">
            <span>Made with</span>
            <Heart size={10} weight="fill" className="text-red-500 animate-pulse sm:w-3 sm:h-3" />
            <span>for good food</span>
          </div>
        </div>
      </div>
    </footer>
  )
}