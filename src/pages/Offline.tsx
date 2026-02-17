/**
 * Offline Page
 * Shown when user is offline and tries to access unavailable content
 */

import { WifiOff, RefreshCw } from 'lucide-react'
import { useState, useEffect } from 'react'

export function Offline() {
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const handleRetry = () => {
    if (navigator.onLine) {
      window.location.reload()
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        {/* Icon */}
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gray-200">
          <WifiOff className="h-12 w-12 text-gray-500" />
        </div>

        {/* Title */}
        <h1 className="mb-4 text-3xl font-bold text-gray-900">You're Offline</h1>

        {/* Description */}
        <p className="mb-8 text-gray-600">
          {isOnline
            ? 'Connection restored! Click retry to reload the page.'
            : 'Please check your internet connection and try again.'}
        </p>

        {/* Status indicator */}
        <div className="mb-8 flex items-center justify-center gap-2">
          <div
            className={`h-3 w-3 rounded-full ${isOnline ? 'animate-pulse bg-green-500' : 'bg-red-500'}`}
          />
          <span className={`text-sm font-medium ${isOnline ? 'text-green-600' : 'text-red-600'}`}>
            {isOnline ? 'Connected' : 'Disconnected'}
          </span>
        </div>

        {/* Retry button */}
        <button
          onClick={handleRetry}
          disabled={!isOnline}
          className="btn-primary inline-flex items-center px-8 py-3 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className={`mr-2 h-5 w-5 ${!isOnline ? '' : 'animate-spin'}`} />
          {isOnline ? 'Reloading...' : 'Retry'}
        </button>

        {/* Cached content message */}
        <div className="mt-8 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm text-blue-800">
            <strong>Good news!</strong> You can still browse cached menu items offline. Some
            features may be limited.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Offline
