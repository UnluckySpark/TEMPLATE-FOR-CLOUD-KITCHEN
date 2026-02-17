/**
 * Home Page
 * Landing page with hero, popular items, and platform links
 */

import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Clock,
  Truck,
  ChefHat
} from '@phosphor-icons/react'
import { useMenu, useConfig } from '../context'
import { MenuCard, MenuCardSkeleton, MenuRow } from '../components/menu'
import { ShopStatus } from '../components/common'
import { PlatformCards } from '../components/home/PlatformCards'

export function Home() {
  const { menuItems, isLoading } = useMenu()
  const { config } = useConfig()

  // Get config values with fallbacks
  const homeConfig = config.home
  const heroConfig = homeConfig?.hero || {
    title: 'Authentic Indian Flavors',
    subtitle: 'Crafted for the Soul',
    tagline: 'Experience the nostalgia of home-style cooking with restaurant-quality finesse. Delivered piping hot to your doorstep or train seat.',
    cta: {
      primary: { text: 'Order Now', link: '/menu' },
      secondary: { text: 'View Tiffin Plans', link: '/tiffin' },
    },
  }

  const popularConfig = homeConfig?.popular || {
    enabled: true,
    title: 'Popular Dishes',
    subtitle: 'Customer favorites',
    limit: 8,
    layout: 'carousel' as const,
    showAll: true,
  }

  // Get popular items (use config limit)
  const popularItems = menuItems
    .filter(item => item.popular && item.available)
    .slice(0, popularConfig.limit || 8)

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white px-4 py-24 sm:px-6 lg:px-8">
        {/* Abstract Background Pattern - Indian Motif (Paisley/Mandala inspired) */}
        <div className="absolute inset-0 -z-10 opacity-[0.03] pointer-events-none overflow-hidden">
           <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
             <path d="M0 0 C 20 10 40 10 50 0 C 60 10 80 10 100 0 V 100 H 0 V 0 Z" fill="currentColor" className="text-navy-900" />
             <pattern id="paisley" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
               <path d="M20,20 C20,10 30,10 30,20 C30,30 20,30 20,20 Z" fill="currentColor" className="text-navy-900" />
               <circle cx="10" cy="10" r="2" fill="currentColor" className="text-coral-500" />
               <circle cx="30" cy="30" r="2" fill="currentColor" className="text-coral-500" />
             </pattern>
             <rect width="100%" height="100%" fill="url(#paisley)" />
           </svg>
        </div>
        
        {/* Soft Blobs - positioned within bounds */}
        <div className="absolute right-0 top-20 h-96 w-96 rounded-full bg-primary-200/20 blur-3xl animate-pulse-soft pointer-events-none" />
        <div className="absolute left-0 top-40 h-64 w-64 rounded-full bg-coral-100/30 blur-3xl animate-pulse-soft [animation-delay:1s] pointer-events-none" />

        <div className="mx-auto max-w-[1920px] text-center pt-12 pb-8">
          <div className="mb-8 flex justify-center animate-fade-in">
             <ShopStatus />
          </div>
          
          <h1 className="mb-8 animate-slide-up font-display font-bold text-navy-900 leading-tight py-2">
            <span className="block text-4xl sm:text-6xl md:text-7xl mb-2 tracking-tight">{heroConfig.title}</span>
            <span className="block text-5xl sm:text-7xl md:text-8xl text-transparent bg-clip-text bg-gradient-to-r from-coral-500 to-coral-600 font-serif italic tracking-tight pb-3">
              {heroConfig.subtitle}
            </span>
          </h1>

          <p className="mx-auto mb-12 max-w-2xl animate-slide-up text-lg md:text-xl text-navy-800/70 delay-100 px-4 leading-relaxed font-sans">
            {heroConfig.tagline}
          </p>
          
          <div className="flex animate-slide-up flex-col items-center justify-center gap-5 delay-200 sm:flex-row px-4">
            <Link
              to={heroConfig.cta?.primary?.link || '/menu'}
              className="group relative overflow-hidden rounded-full bg-navy-900 px-10 py-4 text-lg font-bold text-white shadow-xl shadow-navy-900/20 transition-all duration-300 hover:bg-navy-800 hover:shadow-2xl hover:-translate-y-1"
            >
              <div className="relative z-10 flex items-center gap-2">
                <span>{heroConfig.cta?.primary?.text || 'Order Now'}</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" weight="bold" />
              </div>
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-0 bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700" />
            </Link>
            {heroConfig.cta?.secondary && (
              <Link
                to={heroConfig.cta.secondary.link}
                className="group rounded-full px-10 py-4 text-lg font-bold text-navy-900 border border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50 transition-all duration-300"
              >
                <span className="group-hover:text-coral-600 transition-colors">{heroConfig.cta.secondary.text}</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Quick Stats / Value Props Section */}
      <section className="relative z-10 -mt-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1920px]">
          <div className="grid grid-cols-3 gap-3 sm:gap-4 md:gap-6 max-w-4xl mx-auto">
            {/* Stat 1 */}
            <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-gray-100 bg-white p-4 sm:p-6 md:p-8 text-center shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="relative">
                <div className="mb-2 text-2xl sm:text-3xl md:text-4xl font-bold text-emerald-600">100%</div>
                <p className="text-xs sm:text-sm font-bold text-gray-600 uppercase tracking-wide">Fresh</p>
              </div>
            </div>

            {/* Stat 2 */}
            <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-gray-100 bg-white p-4 sm:p-6 md:p-8 text-center shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-coral-50/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="relative">
                <div className="mb-2 text-2xl sm:text-3xl md:text-4xl font-bold text-coral-600">Daily</div>
                <p className="text-xs sm:text-sm font-bold text-gray-600 uppercase tracking-wide">Made</p>
              </div>
            </div>

            {/* Stat 3 */}
            <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-gray-100 bg-white p-4 sm:p-6 md:p-8 text-center shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="relative">
                <div className="mb-2 text-2xl sm:text-3xl md:text-4xl font-bold text-blue-600">Fast</div>
                <p className="text-xs sm:text-sm font-bold text-gray-600 uppercase tracking-wide">Delivery</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Items */}
      {popularConfig.enabled && (
        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1920px]">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <h2 className="mb-2 text-3xl font-bold text-gray-900">{popularConfig.title || 'Popular Dishes'}</h2>
                <p className="text-gray-600">{popularConfig.subtitle || 'Our customers\' most loved selections'}</p>
              </div>
              {popularConfig.showAll && (
                <Link to="/menu" className="hidden text-sm font-semibold text-primary-600 hover:text-primary-700 sm:block">
                  View All <ArrowRight className="inline h-4 w-4" />
                </Link>
              )}
            </div>

          {isLoading ? (
            <MenuRow>
              {[...Array(4)].map((_, i) => (
                <MenuCardSkeleton key={i} />
              ))}
            </MenuRow>
          ) : (
            <MenuRow>
              {popularItems.map(item => (
                <MenuCard key={item.id} item={item} />
              ))}
            </MenuRow>
          )}
          
            <div className="mt-8 text-center sm:hidden">
              <Link to="/menu" className="btn-outline w-full">
                View All Menu Items
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Features Section - Redesigned for Premium Aesthetic */}
      <section className="relative bg-cream-50 py-32 border-t border-navy-900/5 overflow-hidden">
        {/* Background Texture */}
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(#14175b 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
        
        <div className="relative mx-auto max-w-[1920px] px-6 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-6">
            <div className="max-w-xl">
              <span className="text-coral-500 font-bold tracking-widest text-xs uppercase mb-2 block">The Camellia Standard</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-navy-900 leading-relaxed">
                Not just food.<br/>
                <span className="italic font-serif text-coral-500 pb-2 inline-block pt-2">Culinary excellence.</span>
              </h2>
            </div>
            <p className="max-w-md text-navy-800/60 text-lg font-sans leading-relaxed">
              We blend heritage recipes with modern logistics to ensure every meal is a masterpiece of flavor and timing.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
            {/* Feature 1 */}
            <div className="group relative pt-8 border-t border-navy-900/10 hover:border-coral-500/50 transition-colors duration-500">
              <div className="mb-6 inline-flex items-center justify-center h-20 w-20 rounded-2xl bg-white shadow-sm border border-gray-100 group-hover:-translate-y-2 transition-transform duration-500">
                <ChefHat className="h-10 w-10 text-navy-900 group-hover:text-coral-500 transition-colors duration-300" weight="duotone" />
              </div>
              <h3 className="mb-3 font-display text-2xl font-bold text-navy-900">Culinary Mastery</h3>
              <p className="text-navy-800/60 leading-relaxed font-sans text-base">
                Curated by chefs with decades of experience, ensuring authentic taste and uncompromising hygiene in every bite.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group relative pt-8 border-t border-navy-900/10 hover:border-coral-500/50 transition-colors duration-500">
              <div className="mb-6 inline-flex items-center justify-center h-20 w-20 rounded-2xl bg-white shadow-sm border border-gray-100 group-hover:-translate-y-2 transition-transform duration-500">
                <Clock className="h-10 w-10 text-navy-900 group-hover:text-coral-500 transition-colors duration-300" weight="duotone" />
              </div>
              <h3 className="mb-3 font-display text-2xl font-bold text-navy-900">Precision Timing</h3>
              <p className="text-navy-800/60 leading-relaxed font-sans text-base">
                Optimized delivery routes and real-time kitchen tracking ensure your meal arrives at the peak of freshness.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group relative pt-8 border-t border-navy-900/10 hover:border-coral-500/50 transition-colors duration-500">
              <div className="mb-6 inline-flex items-center justify-center h-20 w-20 rounded-2xl bg-white shadow-sm border border-gray-100 group-hover:-translate-y-2 transition-transform duration-500">
                <Truck className="h-10 w-10 text-navy-900 group-hover:text-coral-500 transition-colors duration-300" weight="duotone" />
              </div>
              <h3 className="mb-3 font-display text-2xl font-bold text-navy-900">Journey & Taste</h3>
              <p className="text-navy-800/60 leading-relaxed font-sans text-base">
                Whether you're at home or on a train, our logistics network bridges the gap between our kitchen and your table.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Links */}
      <section id="platforms" className="px-4 py-24 sm:px-6 lg:px-8 bg-white relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
        <div className="mx-auto max-w-[1920px]">
          <div className="mb-16 text-center max-w-3xl mx-auto">
            <h2 className="mb-4 text-3xl md:text-5xl font-bold text-navy-900 font-display">Order Your Way</h2>
            <p className="text-lg text-gray-500 font-sans">
              Whether you prefer direct chat or your favorite food apps, we're ready to serve you.
            </p>
          </div>

          <PlatformCards />
        </div>
      </section>

      {/* Final CTA - Clean & Bold */}
      <section className="px-4 py-32 bg-white">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="mb-6 font-display text-5xl md:text-7xl font-bold text-gray-900 leading-relaxed tracking-tight">
            Hungry for something <br/>
            <span className="text-primary-900 pb-2 inline-block pt-2">truly special?</span>
          </h2>
          
          <p className="mb-10 text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
            Skip the cooking and let us treat you to a meal you'll remember. 
            Fresh ingredients, authentic spices, delivered hot to your door.
          </p>
          
          <div className="flex justify-center">
            <Link
              to="/menu"
              className="inline-flex items-center gap-3 bg-primary-900 text-white px-10 py-5 rounded-full text-lg font-bold shadow-xl shadow-primary-900/20 transition-all duration-300 hover:bg-black hover:-translate-y-1 active:scale-95 group"
            >
              Explore Full Menu
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" weight="bold" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
