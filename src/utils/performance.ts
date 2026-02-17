/**
 * Performance Utilities
 * Helpers for monitoring and optimizing performance
 */

/**
 * Measure and log Core Web Vitals
 * https://web.dev/vitals/
 */
export function measureWebVitals() {
  if (typeof window === 'undefined' || !('performance' in window)) return

  // Largest Contentful Paint (LCP)
  const observer = new PerformanceObserver(list => {
    const entries = list.getEntries()
    const lastEntry: any = entries[entries.length - 1]
    console.log('[LCP]', lastEntry.renderTime || lastEntry.loadTime)
  })

  observer.observe({ entryTypes: ['largest-contentful-paint'] })

  // First Input Delay (FID) - using polyfill approach
  const fidObserver = new PerformanceObserver(list => {
    list.getEntries().forEach((entry: any) => {
      const fid = entry.processingStart - entry.startTime
      console.log('[FID]', fid)
    })
  })

  try {
    fidObserver.observe({ entryTypes: ['first-input'] })
  } catch (e) {
    // Browser doesn't support first-input
  }

  // Cumulative Layout Shift (CLS)
  let clsValue = 0
  const clsObserver = new PerformanceObserver(list => {
    list.getEntries().forEach((entry: any) => {
      if (!entry.hadRecentInput) {
        clsValue += entry.value
        console.log('[CLS]', clsValue)
      }
    })
  })

  try {
    clsObserver.observe({ entryTypes: ['layout-shift'] })
  } catch (e) {
    // Browser doesn't support layout-shift
  }
}

/**
 * Measure page load performance
 */
export function measurePageLoad() {
  if (typeof window === 'undefined' || !('performance' in window)) return

  window.addEventListener('load', () => {
    const perfData = window.performance.timing
    const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart
    const connectTime = perfData.responseEnd - perfData.requestStart
    const renderTime = perfData.domComplete - perfData.domLoading

    console.log('[Performance Metrics]', {
      'Page Load Time': `${pageLoadTime}ms`,
      'Connect Time': `${connectTime}ms`,
      'Render Time': `${renderTime}ms`,
    })

    // Log to analytics (if enabled)
    if (import.meta.env.VITE_DEBUG === 'true') {
      console.table({
        'Navigation Start': perfData.navigationStart,
        'DOM Content Loaded': perfData.domContentLoadedEventEnd - perfData.navigationStart,
        'Load Complete': pageLoadTime,
        'First Paint': performance.getEntriesByType('paint')[0]?.startTime || 0,
      })
    }
  })
}

/**
 * Debounce function for performance optimization
 * @param fn - Function to debounce
 * @param delay - Delay in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout

  return function (this: any, ...args: Parameters<T>) {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn.apply(this, args), delay)
  }
}

/**
 * Throttle function for performance optimization
 * @param fn - Function to throttle
 * @param limit - Time limit in milliseconds
 * @returns Throttled function
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean

  return function (this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      fn.apply(this, args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * Request Idle Callback polyfill
 * Executes function when browser is idle
 */
export function requestIdleCallback(fn: () => void, timeout: number = 1000) {
  if ('requestIdleCallback' in window) {
    return window.requestIdleCallback(fn, { timeout })
  }

  // Fallback for browsers that don't support requestIdleCallback
  return setTimeout(fn, 1)
}

/**
 * Preconnect to external domains
 * Improves loading speed for external resources
 */
export function preconnect(url: string) {
  const link = document.createElement('link')
  link.rel = 'preconnect'
  link.href = url
  link.crossOrigin = 'anonymous'
  document.head.appendChild(link)
}

/**
 * DNS Prefetch for external domains
 * Resolves DNS before fetching resources
 */
export function dnsPrefetch(url: string) {
  const link = document.createElement('link')
  link.rel = 'dns-prefetch'
  link.href = url
  document.head.appendChild(link)
}

/**
 * Prefetch resource
 * Loads resource in background with low priority
 */
export function prefetchResource(url: string, type: 'script' | 'style' | 'image' = 'script') {
  const link = document.createElement('link')
  link.rel = 'prefetch'
  link.href = url
  link.as = type
  document.head.appendChild(link)
}

/**
 * Get current memory usage (if available)
 */
export function getMemoryUsage(): {
  usedJSHeapSize: number
  totalJSHeapSize: number
  jsHeapSizeLimit: number
} | null {
  if ('memory' in performance && (performance as any).memory) {
    const memory = (performance as any).memory
    return {
      usedJSHeapSize: Math.round(memory.usedJSHeapSize / 1048576), // MB
      totalJSHeapSize: Math.round(memory.totalJSHeapSize / 1048576),
      jsHeapSizeLimit: Math.round(memory.jsHeapSizeLimit / 1048576),
    }
  }
  return null
}

/**
 * Log bundle size in development
 */
export function logBundleSize() {
  if (import.meta.env.DEV && import.meta.env.VITE_DEBUG === 'true') {
    const scripts = document.querySelectorAll('script[src]')
    let totalSize = 0

    scripts.forEach(script => {
      const src = (script as HTMLScriptElement).src
      if (src) {
        fetch(src, { method: 'HEAD' })
          .then(response => {
            const size = parseInt(response.headers.get('content-length') || '0', 10)
            totalSize += size
            console.log(`[Bundle] ${src.split('/').pop()}: ${(size / 1024).toFixed(2)} KB`)
          })
          .catch(() => {
            // Ignore CORS errors
          })
      }
    })

    setTimeout(() => {
      console.log(`[Bundle] Total Size: ${(totalSize / 1024).toFixed(2)} KB`)
    }, 2000)
  }
}

/**
 * Enable performance monitoring in development
 */
export function enablePerformanceMonitoring() {
  if (import.meta.env.DEV && import.meta.env.VITE_DEBUG === 'true') {
    measureWebVitals()
    measurePageLoad()
    logBundleSize()

    // Log memory usage every 30 seconds
    setInterval(() => {
      const memory = getMemoryUsage()
      if (memory) {
        console.log('[Memory]', memory)
      }
    }, 30000)
  }
}
