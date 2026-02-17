/**
 * SearchBar Component
 * Search input with debounce for menu items
 */

import { useState, useEffect, useRef } from 'react'
import { MagnifyingGlass as Search, X } from '@phosphor-icons/react'
import { useDebounce } from '../../hooks'

interface SearchBarProps {
  value: string
  onChange: (query: string) => void
  placeholder?: string
  debounceDelay?: number
  resultsCount?: number
  className?: string
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search menu items...',
  debounceDelay = 300,
  resultsCount,
  className = '',
}: SearchBarProps) {
  const [localValue, setLocalValue] = useState(value)
  const debouncedValue = useDebounce(localValue, debounceDelay)
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // Update parent with debounced value
  useEffect(() => {
    onChange(debouncedValue)
  }, [debouncedValue, onChange])

  // Sync with external value changes
  useEffect(() => {
    setLocalValue(value)
  }, [value])

  const handleClear = () => {
    setLocalValue('')
    onChange('')
    inputRef.current?.focus()
  }

  return (
    <div className={`${className}`}>
      <div
        className={`relative flex items-center bg-white rounded-xl border-2 transition-all duration-300 ${
           isFocused ? 'border-coral-500 shadow-md' : 'border-gray-100 shadow-sm'
        }`}
      >
        {/* Search Icon */}
        <div className={`pl-3 sm:pl-4 pr-2 transition-colors duration-300 ${isFocused ? 'text-coral-500' : 'text-gray-400'}`}>
          <Search size={18} className="sm:w-5 sm:h-5" weight={isFocused ? "bold" : "regular"} />
        </div>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          id="menu-search"
          name="search"
          value={localValue}
          onChange={e => setLocalValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="w-full bg-transparent py-2.5 sm:py-3 pr-2 text-navy-900 text-sm sm:text-base font-medium placeholder-gray-400 focus:outline-none placeholder:text-xs sm:placeholder:text-sm"
          placeholder={placeholder}
        />

        {/* Clear Button */}
        {localValue && (
          <button
            onClick={handleClear}
            className="pr-3 sm:pr-4 pl-2 text-gray-400 hover:text-coral-500 transition-colors transform hover:scale-110 active:scale-95"
            aria-label="Clear search"
          >
            <X size={16} className="sm:w-[18px] sm:h-[18px]" weight="bold" />
          </button>
        )}
      </div>

      {/* Results Count Overlay (Absolute to avoid pushing content) */}
      {resultsCount !== undefined && localValue && (
         <div className="absolute mt-1 ml-2 px-2 py-1 rounded-md bg-white/90 backdrop-blur-sm border border-gray-100 shadow-sm flex items-center gap-2 text-xs font-bold animate-fade-in text-navy-900 z-10">
           <span className={`h-1.5 w-1.5 rounded-full ${resultsCount > 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
           {resultsCount === 0 ? (
             <span>No results</span>
           ) : (
             <span>{resultsCount} {resultsCount === 1 ? 'dish' : 'dishes'}</span>
           )}
         </div>
      )}
    </div>
  )
}

/**
 * Compact search bar (for mobile)
 */
export function SearchBarCompact({
  value,
  onChange,
  placeholder = 'Search...',
}: Omit<SearchBarProps, 'debounceDelay' | 'resultsCount' | 'className'>) {
  const [localValue, setLocalValue] = useState(value)
  const debouncedValue = useDebounce(localValue, 300)

  useEffect(() => {
    onChange(debouncedValue)
  }, [debouncedValue, onChange])

  useEffect(() => {
    setLocalValue(value)
  }, [value])

  return (
    <div className="relative group">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 group-focus-within:text-coral-500 transition-colors" weight="bold" />
      <input
        type="text"
        id="menu-search-compact"
        name="search"
        value={localValue}
        onChange={e => setLocalValue(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border border-gray-200 bg-gray-50/50 py-2 pl-9 pr-9 text-sm transition-all focus:border-coral-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-coral-500/10 placeholder-gray-400"
      />
      {localValue && (
        <button
          onClick={() => {
            setLocalValue('')
            onChange('')
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-coral-500 hover:scale-110 transition-all"
        >
          <X className="h-4 w-4" weight="bold" />
        </button>
      )}
    </div>
  )
}
