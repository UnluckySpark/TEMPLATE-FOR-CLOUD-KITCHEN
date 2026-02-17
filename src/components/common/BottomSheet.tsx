import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { X } from '@phosphor-icons/react'

interface BottomSheetProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  className?: string
}

/**
 * Bottom Sheet component for mobile
 * Slides up from the bottom of the screen with backdrop
 * Supports swipe-to-dismiss gesture
 */
export function BottomSheet({
  isOpen,
  onClose,
  title,
  children,
  className = '',
}: BottomSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const [startY, setStartY] = useState(0)
  const [currentY, setCurrentY] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Swipe to dismiss handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0]
    setStartY(touch.clientY)
    setCurrentY(touch.clientY)
    setIsDragging(true)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return
    const touch = e.touches[0]
    const deltaY = touch.clientY - startY

    // Only allow downward swipes (deltaY > 0)
    if (deltaY > 0) {
      setCurrentY(touch.clientY)
    }
  }

  const handleTouchEnd = () => {
    if (!isDragging) return

    const deltaY = currentY - startY
    const threshold = 100 // Swipe down 100px to dismiss

    if (deltaY > threshold) {
      onClose()
    }

    setIsDragging(false)
    setStartY(0)
    setCurrentY(0)
  }

  if (!isOpen) return null

  const translateY = isDragging ? Math.max(0, currentY - startY) : 0

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Bottom Sheet */}
      <div
        ref={sheetRef}
        className={`fixed bottom-0 left-0 right-0 z-50 flex max-h-[85vh] flex-col rounded-t-3xl bg-white shadow-2xl ${isDragging ? '' : 'transition-transform'} ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'bottom-sheet-title' : undefined}
        style={{ transform: `translateY(${translateY}px)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Drag Handle */}
        <div className="flex items-center justify-center py-4 cursor-grab active:cursor-grabbing">
          <div className="h-1.5 w-12 rounded-full bg-gray-300" />
        </div>

        {/* Header */}
        {title && (
          <div className="flex items-center justify-between border-b border-gray-100 px-4 sm:px-6 pb-4">
            <h2
              id="bottom-sheet-title"
              className="text-lg sm:text-xl font-bold text-navy-900"
            >
              {title}
            </h2>
            <button
              onClick={onClose}
              className="flex h-11 w-11 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 active:scale-95"
              aria-label="Close"
            >
              <X size={24} weight="bold" />
            </button>
          </div>
        )}

        {/* Content - Consistent padding with mobile design */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">{children}</div>
      </div>
    </>
  )
}
