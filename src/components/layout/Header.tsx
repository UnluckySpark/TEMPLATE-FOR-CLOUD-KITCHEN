import { ShoppingCart, List, ForkKnife, CaretLeft } from '@phosphor-icons/react'
import { useState, useEffect, Fragment } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Transition } from '@headlessui/react'
import { useCart } from '../../context'
import { ShopStatus } from '../common'

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { itemCount } = useCart()
  const location = useLocation()

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location])

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [mobileMenuOpen])

  // Swipe to close handlers
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)
  const minSwipeDistance = 50

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null) // Reset
    setTouchStart(e.targetTouches[0].clientX)
  }

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    const distance = touchStart - touchEnd
    const isRightSwipe = distance < -minSwipeDistance
    
    if (isRightSwipe) {
      setMobileMenuOpen(false)
    }
  }

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/tiffin', label: 'Tiffins' },
    { path: '/menu', label: 'Menu' },
  ]

  const isActive = (path: string) => location.pathname === path

  return (
    <>
      <header 
        className={`sticky top-0 left-0 right-0 z-40 transition-all duration-300 border-b border-gray-100 ${
          scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm' : 'bg-white'
        }`}
      >
        <nav className="mx-auto max-w-[1920px] px-3 sm:px-4 lg:px-8 py-2 sm:py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Logo */}
              <Link to="/" className="group flex items-center gap-2 sm:gap-3 outline-none">
                <div className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center overflow-hidden rounded-lg sm:rounded-xl bg-primary-900 text-white shadow-md sm:shadow-lg transition-transform group-hover:scale-105 group-focus:scale-105">
                  <img
                    src="/Icon.png"
                    alt="Camellia"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                      e.currentTarget.parentElement?.classList.add('fallback-icon')
                    }}
                  />
                  <ForkKnife className="absolute hidden h-4 w-4 sm:h-5 sm:w-5 text-white group-[.fallback-icon]:block" weight="fill" />
                </div>
                <span className="font-display text-lg sm:text-2xl font-bold tracking-tight text-primary-900 leading-none">
                  CAMELLIA
                </span>
              </Link>

              {/* Shop Status Badge (Desktop) */}
              <div className="pb-1 hidden md:block">
                 {location.pathname !== '/' && <ShopStatus variant="compact" />}
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden items-center gap-8 md:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-sm font-semibold transition-colors hover:text-primary-600 ${
                    isActive(link.path) ? 'text-primary-600' : 'text-gray-600'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              
              <Link
                to="/cart"
                className="relative group flex items-center gap-2 rounded-full bg-primary-900 px-6 py-2.5 text-white shadow-lg shadow-primary-900/20 transition-all hover:bg-black hover:shadow-primary-900/30 active:scale-95"
              >
                <ShoppingCart size={18} weight="bold" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                <span className="text-sm font-bold">Cart</span>
                {itemCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 animate-bounce items-center justify-center rounded-full bg-coral-500 text-[10px] font-bold shadow-sm ring-2 ring-white">
                    {itemCount}
                  </span>
                )}
              </Link>
            </div>

            {/* Mobile Actions */}
            <div className="flex items-center gap-2 sm:gap-3 md:hidden">
              <Link
                to="/cart"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 text-gray-900 shadow-sm border border-gray-100 transition-colors hover:bg-gray-100 active:scale-95"
                aria-label="Cart"
              >
                <ShoppingCart size={20} weight="bold" />
                {itemCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-coral-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                    {itemCount}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setMobileMenuOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-900 text-white shadow-md shadow-primary-900/20 transition-all active:scale-95"
                aria-label="Open menu"
              >
                <List size={20} weight="bold" />
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Drawer (Overlay) */}
      <Transition show={mobileMenuOpen} as={Fragment}>
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div 
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
          </Transition.Child>
          
          {/* Drawer Panel */}
          <Transition.Child
            as={Fragment}
            enter="transform transition ease-out duration-300"
            enterFrom="translate-x-full"
            enterTo="translate-x-0"
            leave="transform transition ease-in duration-200"
            leaveFrom="translate-x-0"
            leaveTo="translate-x-full"
          >
            <div 
              className="absolute inset-0 bg-white flex flex-col"
              style={{ touchAction: 'pan-y' }}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
               {/* Drawer Header */}
               <div className="p-5 flex items-center justify-between bg-white border-b border-gray-50">
                  <button 
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-navy-900 transition-colors active:scale-95"
                  >
                    <CaretLeft size={24} weight="bold" />
                    <span className="font-display font-bold text-lg">Back</span>
                  </button>

                  <ShopStatus variant="ghost" />
               </div>

               {/* Drawer Content */}
               <div className="flex-1 overflow-y-auto p-5">
                  {/* Links */}
                  <div className="space-y-2">
                    {navLinks.map((link) => (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`block rounded-xl px-4 py-4 text-base font-bold transition-all ${
                          isActive(link.path)
                            ? 'bg-primary-50 text-primary-900 shadow-sm border border-primary-100' 
                            : 'text-gray-600 hover:bg-gray-50 hover:text-navy-900 border border-transparent'
                        }`}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>

                  <div className="mt-8 pt-8 border-t border-gray-100">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Account</p>
                      <Link
                        to="/cart"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between rounded-xl border border-gray-200 p-4 font-bold text-navy-900 hover:bg-gray-50 transition-colors"
                      >
                         <span className="flex items-center gap-3">
                           <div className="bg-primary-100 p-2 rounded-lg text-primary-700">
                              <ShoppingCart size={20} weight="fill" />
                           </div>
                           Your Cart
                         </span>
                         {itemCount > 0 && (
                            <span className="bg-coral-500 text-white text-xs font-bold px-2 py-1 rounded-md">
                              {itemCount} items
                            </span>
                         )}
                      </Link>
                  </div>
               </div>

               {/* Drawer Footer */}
               <div className="p-5 bg-gray-50 text-center text-xs text-gray-400 font-medium border-t border-gray-100">
                  <div className="mb-3 opacity-50">
                    <span className="tracking-widest uppercase text-[10px]">Swipe to close</span>
                  </div>
                  &copy; {new Date().getFullYear()} Camellia Cloud Kitchen
               </div>
            </div>
          </Transition.Child>
        </div>
      </Transition>
    </>
  )
}
