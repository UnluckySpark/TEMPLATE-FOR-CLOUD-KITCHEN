/**
 * Resync Overlay Component
 * Shows when menu/config data is updating
 */

import { useEffect, useState } from 'react'
import { RefreshCw, CheckCircle } from 'lucide-react'

interface ResyncOverlayProps {
  show: boolean
  message?: string
  onComplete?: () => void
}

export function ResyncOverlay({
  show,
  message = 'Updating menu...',
  onComplete,
}: ResyncOverlayProps) {
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    if (show) {
      // Reset state asynchronously to avoid cascading render
      const resetTimer = setTimeout(() => setIsComplete(false), 0)

      // Show success message after 1.5 seconds
      const successTimer = setTimeout(() => {
        setIsComplete(true)
      }, 1500)

      // Hide overlay after 3 seconds total
      const hideTimer = setTimeout(() => {
        if (onComplete) {
          onComplete()
        }
      }, 3000)

      return () => {
        clearTimeout(resetTimer)
        clearTimeout(successTimer)
        clearTimeout(hideTimer)
      }
    }
  }, [show, onComplete])

  if (!show) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="animate-fade-in card max-w-sm">
        <div className="flex items-center gap-4">
          {isComplete ? (
            <>
              <CheckCircle className="h-8 w-8 text-secondary-500" />
              <div>
                <h3 className="font-semibold text-gray-900">Updated!</h3>
                <p className="text-sm text-gray-600">Menu is up to date</p>
              </div>
            </>
          ) : (
            <>
              <RefreshCw className="h-8 w-8 animate-spin text-primary-500" />
              <div>
                <h3 className="font-semibold text-gray-900">{message}</h3>
                <p className="text-sm text-gray-600">Please wait...</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
