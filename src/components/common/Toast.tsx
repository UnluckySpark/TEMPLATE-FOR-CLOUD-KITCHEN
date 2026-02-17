import { useState, useEffect } from 'react'
import { CheckCircle, Warning, Info, X } from '@phosphor-icons/react'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

interface ToastProps {
  message: string
  type?: ToastType
  duration?: number
  onClose: () => void
}

export function Toast({ message, type = 'success', duration = 3000, onClose }: ToastProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Small delay to allow enter animation
    const timer = setTimeout(() => setIsVisible(true), 10)
    
    // Auto close timer
    const closeTimer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onClose, 300) // Wait for exit animation
    }, duration)

    return () => {
      clearTimeout(timer)
      clearTimeout(closeTimer)
    }
  }, [duration, onClose])

  const styles = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    error: 'bg-rose-50 border-rose-200 text-rose-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
  }

  const icons = {
    success: <CheckCircle size={24} weight="fill" className="text-emerald-500" />,
    error: <Warning size={24} weight="fill" className="text-rose-500" />,
    info: <Info size={24} weight="fill" className="text-blue-500" />,
    warning: <Warning size={24} weight="fill" className="text-amber-500" />,
  }

  return (
    <div
      className={`fixed bottom-6 left-1/2 z-50 flex w-full max-w-sm -translate-x-1/2 transform items-center gap-3 rounded-2xl border p-4 shadow-xl transition-all duration-300 ${
        styles[type]
      } ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}
      role="alert"
    >
      <div className="flex-shrink-0 animate-bounce">{icons[type]}</div>
      <p className="flex-1 text-sm font-semibold">{message}</p>
      <button
        onClick={() => {
          setIsVisible(false)
          setTimeout(onClose, 300)
        }}
        className="rounded-full p-1 opacity-60 hover:bg-black/5 hover:opacity-100"
      >
        <X size={16} weight="bold" />
      </button>
    </div>
  )
}
