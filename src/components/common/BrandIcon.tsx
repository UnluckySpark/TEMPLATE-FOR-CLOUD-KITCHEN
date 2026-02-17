import type { LucideIcon } from 'lucide-react'

interface BrandIconProps {
  icon: LucideIcon
  color?: 'primary' | 'secondary' | 'blue' | 'purple' | 'orange' | 'red' | 'green'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  variant?: 'solid' | 'light' | 'outline'
}

export function BrandIcon({
  icon: Icon,
  color = 'primary',
  size = 'md',
  className = '',
  variant = 'light',
}: BrandIconProps) {
  const colorMap = {
    primary: {
      light: 'bg-primary-50 text-primary-600',
      solid: 'bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/30',
      outline: 'border-2 border-primary-100 text-primary-600 bg-transparent',
    },
    secondary: {
      light: 'bg-secondary-50 text-secondary-600',
      solid: 'bg-gradient-to-br from-secondary-500 to-secondary-600 text-white shadow-lg shadow-secondary-500/30',
      outline: 'border-2 border-secondary-100 text-secondary-600 bg-transparent',
    },
    blue: {
      light: 'bg-blue-50 text-blue-600',
      solid: 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30',
      outline: 'border-2 border-blue-100 text-blue-600 bg-transparent',
    },
    purple: {
      light: 'bg-purple-50 text-purple-600',
      solid: 'bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/30',
      outline: 'border-2 border-purple-100 text-purple-600 bg-transparent',
    },
    orange: {
      light: 'bg-orange-50 text-orange-600',
      solid: 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30',
      outline: 'border-2 border-orange-100 text-orange-600 bg-transparent',
    },
    red: {
      light: 'bg-red-50 text-red-600',
      solid: 'bg-gradient-to-br from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30',
      outline: 'border-2 border-red-100 text-red-600 bg-transparent',
    },
    green: {
      light: 'bg-emerald-50 text-emerald-600',
      solid: 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/30',
      outline: 'border-2 border-emerald-100 text-emerald-600 bg-transparent',
    },
  }

  const sizeClasses = {
    sm: 'h-8 w-8 p-1.5',
    md: 'h-10 w-10 p-2',
    lg: 'h-12 w-12 p-2.5',
    xl: 'h-16 w-16 p-4',
  }

  return (
    <div
      className={`inline-flex items-center justify-center rounded-2xl transition-transform hover:scale-105 ${colorMap[color][variant]} ${sizeClasses[size]} ${className}`}
    >
      <Icon className="h-full w-full" strokeWidth={2.5} />
    </div>
  )
}
