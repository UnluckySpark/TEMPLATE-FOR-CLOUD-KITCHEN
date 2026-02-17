/**
 * Config Service
 * Fetches and manages app configuration from Google Drive
 */

import { configCache } from './cacheService'
import type { AppConfig } from '../types/config'

let cachedConfig: AppConfig | null = null

/**
 * Fetch config from Google Drive
 * @param configUrl - Google Drive public JSON URL
 * @returns App configuration
 */
export async function fetchConfigFromGoogleDrive(configUrl: string): Promise<AppConfig> {
  try {
    const response = await fetch(configUrl, {
      cache: 'no-cache', // Always get fresh data
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch config: ${response.status} ${response.statusText}`)
    }

    const config = await response.json()

    // Validate required config fields
    if (!config.business || !config.business.name) {
      throw new Error('Invalid config: missing business information')
    }

    return config as AppConfig
  } catch (error) {
    console.error('Failed to fetch config from Google Drive:', error)
    throw error
  }
}

/**
 * Get config with caching
 * @param configUrl - Google Drive public JSON URL
 * @param forceRefresh - Force fetch even if cached
 * @returns Config and cache status
 */
export async function getConfig(
  configUrl: string,
  forceRefresh = false
): Promise<{ config: AppConfig; fromCache: boolean; hasChanged: boolean }> {
  // Return cached config if available and not forcing refresh
  if (cachedConfig && !forceRefresh) {
    return {
      config: cachedConfig,
      fromCache: true,
      hasChanged: false,
    }
  }

  // Fetch fresh config
  const freshConfig = await fetchConfigFromGoogleDrive(configUrl)

  // Check if config changed
  const hasChanged = await configCache.hasChanged(freshConfig)

  // Update cache
  if (hasChanged) {
    await configCache.updateHash(freshConfig)
    cachedConfig = freshConfig
  }

  return {
    config: freshConfig,
    fromCache: false,
    hasChanged,
  }
}

/**
 * Get cached config (in-memory only)
 */
export function getCachedConfig(): AppConfig | null {
  return cachedConfig
}

/**
 * Clear config cache
 */
export function clearConfigCache(): void {
  cachedConfig = null
}

/**
 * Check if config should be refreshed based on polling interval
 * @param intervalMinutes - Polling interval in minutes (from config)
 */
export function shouldRefreshConfig(intervalMinutes: number): boolean {
  return configCache.shouldRefresh(intervalMinutes)
}

/**
 * Get default config (fallback if fetch fails)
 */
export function getDefaultConfig(): AppConfig {
  return {
    business: {
      name: 'Cloud Kitchen',
      tagline: 'Delicious food delivered fresh',
      whatsappNumber: '919876543210',
    },
    pricing: {
      taxIncluded: true,
      currency: 'INR',
      minimumOrderValue: 200,
    },
    delivery: {
      chargesEnabled: false, // Delivery charges disabled - set to true to enable
      homeDelivery: {
        enabled: true,
        charge: 40,
        freeAbove: 500,
      },
      trainDelivery: {
        enabled: true,
        charge: 50,
        freeAbove: 600,
        note: 'Platform fee included',
      },
    },
    platforms: {
      zomato: { enabled: false, url: '', name: 'Zomato', icon: '/zomato.png' },
      swiggy: { enabled: false, url: '', name: 'Swiggy', icon: '/swiggy.jpeg' },
      railRestro: { enabled: false, url: '', name: 'RailRestro', icon: '/railrestro.jpeg' },
    },
    polling: {
      menuInterval: 30,
      configInterval: 15,
    },
    features: {
      prefetchEnabled: true,
      pwaEnabled: true,
      offlineMode: true,
    },
    pdf: {
      enabled: false, // PDF generation disabled (requires Vercel Pro for Blob Storage)
      password: 'default123',
      includeInWhatsApp: false,
      fallbackToPlainText: true,
    },
    ui: {
      itemsPerPage: 12,
      showPopularSection: true,
      showCategoryIcons: true,
      enableImageZoom: true,
      showRatings: false,
      animationsEnabled: true,
      theme: {
        colors: {
          primary: '#ef4444',
          secondary: '#10b981',
          accent: '#3b82f6',
          background: '#ffffff',
          text: '#1f2937',
        },
        fonts: {
          display: 'Poppins',
          heading: 'Poppins',
          body: 'Inter',
          mono: 'JetBrains Mono',
        },
        borderRadius: {
          small: '0.5rem',
          medium: '1rem',
          large: '2rem',
          card: '1.5rem',
        },
      },
      mobileNav: {
        position: 'top',
        items: ['home', 'menu', 'cart', 'tiffin'],
      },
      animations: {
        enabled: true,
        speed: 'normal',
        reducedMotion: true,
      },
      images: {
        quality: 85,
        lazy: true,
        zoom: true,
        placeholder: 'blur',
      },
    },
    filters: {
      categories: [
        { value: 'veg', label: 'Veg', description: 'Vegetarian dishes' },
        { value: 'nonveg', label: 'Non-Veg', description: 'Non-vegetarian dishes' },
        { value: 'mains', label: 'Mains', description: 'Main course items' },
        { value: 'bestseller', label: 'Bestseller', description: 'Most popular items' },
        { value: 'combos', label: 'Combos', description: 'Combination meals' },
        { value: 'rice', label: 'Rice', description: 'Rice dishes' },
        { value: 'breads', label: 'Breads', description: 'Bread items' },
      ],
      dietaryTags: [
        { value: 'mild', label: 'Mild', description: 'Mild spice level' },
        { value: 'spicy', label: 'Spicy', description: 'Spicy flavor' },
        { value: 'bland', label: 'Bland', description: 'No or minimal spices' },
      ],
    },
    home: {
      enabled: true,
      hero: {
        layout: 'full-height',
        image: '',
        imageMobile: '',
        title: 'Authentic Indian Flavors',
        subtitle: 'Crafted for the Soul',
        tagline: 'Experience the nostalgia of home-cooked meals delivered fresh to your doorstep',
        cta: {
          primary: { text: 'Order Now', link: '/menu' },
          secondary: { text: 'View Tiffin Plans', link: '/tiffin' },
        },
      },
      categories: {
        enabled: true,
        layout: '2x2',
        items: [],
      },
      popular: {
        enabled: true,
        title: 'Popular Dishes',
        subtitle: 'Customer favorites',
        limit: 8,
        layout: 'carousel',
        showAll: true,
      },
      features: {
        enabled: true,
        title: 'Why Choose Us',
        items: [],
      },
      platforms: {
        enabled: true,
        title: 'Order Through Your Favorite Platform',
        layout: 'grid',
        showWhatsApp: true,
      },
      cta: {
        enabled: true,
        title: 'Ready to Order?',
        subtitle: 'Get fresh meals delivered to your doorstep',
        buttonText: 'Browse Menu',
        backgroundImage: '',
      },
    },
    menu: {
      layout: {
        desktop: 'grid',
        tablet: 'grid',
        mobile: 'list',
        gridColumns: {
          desktop: 4,
          tablet: 2,
          mobile: 1,
        },
      },
      cardStyle: 'standard',
      filterLayout: {
        desktop: 'sidebar',
        mobile: 'bottom-sheet',
      },
      itemsPerPage: {
        desktop: 12,
        tablet: 8,
        mobile: 6,
      },
      showFilters: true,
      showSearch: true,
      showSorting: true,
      emptyState: {
        image: '',
        title: 'No items found',
        subtitle: 'Try adjusting your filters',
      },
    },
    cart: {
      layout: {
        desktop: '3-column',
        mobile: 'sticky-summary',
      },
      enableGuestCheckout: true,
      requiredFields: ['name', 'phone', 'address'],
      showDeliveryEstimate: true,
      emptyState: {
        image: '',
        title: 'Your cart is empty',
        subtitle: 'Add items to get started',
        ctaText: 'Browse Menu',
      },
    },
    sections: {
      popularTitle: 'Popular Dishes',
      cartItemsLabel: 'Your Items',
      deliveryLabel: 'Delivery Details',
      orderSummaryLabel: 'Order Summary',
    },
    pages: {
      home: true,
      menu: true,
      cart: true,
      tiffin: true,
      about: false,
      contact: false,
      blog: false,
    },
    tiffin: {
      enabled: true,
      title: 'Monthly Tiffin Service',
      subtitle: 'Fresh, homemade meals delivered daily',
      description: 'Enjoy delicious, home-style meals delivered to your doorstep every day. Choose from our flexible tiffin plans that suit your needs.',
      phoneNumbers: [9006788753, 9310398509, 7480910394],
      plans: [
        {
          id: 'gold-plan',
          name: 'Gold Plan',
          description: 'Lunch and Dinner',
          duration: '30 Days (60 Meals)',
          price: 5000,
          deliveryCharge: 250,
          trialPrice: 140,
          trialDelivery: 20,
          features: [
            'Basmati Rice',
            '2 Tawa Roti',
            'Dal Fry',
            'Seasonal Sabji',
            'Paneer/Rajma/Chicken/Egg (once a week)',
            'Delivered in stainless steel tiffin',
          ],
          popular: false,
          timings: [
            { tag: 'Lunch', time: '09:00 AM - 01:00 PM', color: 'orange' },
            { tag: 'Dinner', time: '07:00 PM - 09:00 PM', color: 'indigo' },
          ],
        },
        {
          id: 'platinum-plan',
          name: 'Platinum Plan',
          description: 'Premium Lunch and Dinner',
          duration: '30 Days (60 Meals)',
          price: 7000,
          deliveryCharge: 250,
          trialPrice: 200,
          trialDelivery: 20,
          features: [
            'India Gate Basmati Rice',
            '2 Tawa Roti',
            'Dal Fry',
            'Paneer/Rajma/Mushroom/Chicken/Egg/Broccoli',
            'Seasonal Sabji, Nutrela',
            'Sweet (Balusahi)/Salad',
            'Delivered in hot case',
          ],
          popular: true,
          timings: [
            { tag: 'Lunch', time: '09:00 AM - 01:00 PM', color: 'orange' },
            { tag: 'Dinner', time: '07:00 PM - 09:00 PM', color: 'indigo' },
          ],
        },
        {
          id: 'titanium-plan',
          name: 'Titanium Plan',
          description: 'Fully Customizable Menu',
          duration: '30 Days',
          price: 15000,
          deliveryCharge: 0,
          features: [
            'Choose any dish from Indian cuisine',
            '4 hours advance notice required',
            'Delivered in hot case',
            'Single person serving',
            'Complete customization',
            'Premium service',
          ],
          popular: false,
          timings: [
            { tag: 'Available', time: '08:00 AM - 06:00 PM', color: 'purple' },
          ],
        },
      ],
      deliveryNote: 'Delivery charges may apply based on location',
      contactMessage: 'Contact us to customize your tiffin plan or try our food',
      terms: [
        'Rate applicable only for 100% advance payment',
        'Food will not be counted if informed 4 hours in advance',
        'Missed meals without notice will be counted',
      ],
    },
  }
}
