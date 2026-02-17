/**
 * LoadingSpinner Component
 * Displays a loading spinner with optional full-screen overlay
 */

interface LoadingSpinnerProps {
  fullScreen?: boolean
  size?: 'sm' | 'md' | 'lg'
  text?: string
  className?: string
}

export function LoadingSpinner({
  fullScreen = false,
  size = 'md',
  text,
  className = '',
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-16 w-16',
    lg: 'h-24 w-24',
  }

  // Custom SVG Loader: A stylized plate/bowl with rising steam
  const CustomLoader = () => (
    <div className={`relative ${sizeClasses[size]} ${className}`}>
      {/* Plate */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-navy-900 rounded-b-full opacity-90 shadow-lg" />
      <div className="absolute inset-x-[10%] bottom-[25%] h-1/4 bg-white/10 rounded-full blur-[1px]" />

      {/* Steam Particles */}
      <div className="absolute inset-x-0 bottom-[40%] flex justify-center gap-1.5 h-[60%] overflow-hidden">
        <div className="w-1 bg-gradient-to-t from-coral-500/80 to-transparent rounded-full animate-steam [animation-delay:0s]" style={{ height: '60%' }} />
        <div className="w-1 bg-gradient-to-t from-coral-500/60 to-transparent rounded-full animate-steam [animation-delay:0.3s]" style={{ height: '80%' }} />
        <div className="w-1 bg-gradient-to-t from-coral-500/80 to-transparent rounded-full animate-steam [animation-delay:0.6s]" style={{ height: '50%' }} />
      </div>
    </div>
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/95 backdrop-blur-md">
        <div className="relative flex flex-col items-center justify-center p-8">
           <div className="mb-8 scale-150">
             <CustomLoader />
           </div>
           <div className="flex flex-col items-center gap-2">
             <h3 className="font-display text-2xl font-bold tracking-widest text-navy-900 uppercase">Camellia</h3>
             <p className="text-xs font-bold tracking-[0.2em] text-coral-500 uppercase">Authentic Indian Flavors</p>
           </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <CustomLoader />
      {text && <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{text}</p>}
    </div>
  )
}

/**
 * LoadingDots Component
 * Simple loading dots animation (lighter weight than spinner)
 */
export function LoadingDots({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <div className="h-2 w-2 animate-bounce rounded-full bg-primary-600 [animation-delay:-0.3s]" />
      <div className="h-2 w-2 animate-bounce rounded-full bg-primary-600 [animation-delay:-0.15s]" />
      <div className="h-2 w-2 animate-bounce rounded-full bg-primary-600" />
    </div>
  )
}

/**
 * LoadingBar Component
 * Linear loading indicator (for page transitions)
 */
export function LoadingBar({ className = '' }: { className?: string }) {
  return (
    <div className={`h-1 w-full overflow-hidden bg-gray-200 ${className}`}>
      <div className="h-full w-1/3 animate-[loading-bar_1s_ease-in-out_infinite] bg-primary-600" />
    </div>
  )
}

/**
 * Skeleton Loader Component
 * For content placeholders
 */
interface SkeletonProps {
  className?: string
  variant?: 'text' | 'circular' | 'rectangular'
}

export function Skeleton({ className = '', variant = 'rectangular' }: SkeletonProps) {
  const variantClasses = {
    text: 'h-4 w-full rounded',
    circular: 'h-12 w-12 rounded-full',
    rectangular: 'h-24 w-full rounded-lg',
  }

  return (
    <div
      className={`animate-pulse bg-gray-200 ${variantClasses[variant]} ${className}`}
      aria-label="Loading..."
      role="status"
    />
  )
}
