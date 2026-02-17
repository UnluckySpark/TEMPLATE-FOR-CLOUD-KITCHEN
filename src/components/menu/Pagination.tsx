/**
 * Pagination Component
 * Page navigation with hover-triggered prefetch
 */

import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import { useHoverPrefetch } from '../../hooks'
import { prefetchNextPageDebounced, prefetchPreviousPageDebounced } from '../../services'
import type { MenuItem } from '../../types/menu'

interface PaginationProps {
  /**
   * Current page (1-indexed)
   */
  currentPage: number

  /**
   * Total number of pages
   */
  totalPages: number

  /**
   * Items per page
   */
  itemsPerPage: number

  /**
   * All items (for prefetching)
   */
  allItems?: MenuItem[]

  /**
   * Callback when page changes
   */
  onPageChange: (page: number) => void

  /**
   * Additional CSS classes
   */
  className?: string
}

/**
 * Pagination with hover-triggered prefetching
 */
export function Pagination({
  currentPage,
  totalPages,
  itemsPerPage,
  allItems = [],
  onPageChange,
  className = '',
}: PaginationProps) {
  const hasPrevious = currentPage > 1
  const hasNext = currentPage < totalPages

  // Prefetch next page on hover
  const nextPrefetch = useHoverPrefetch(
    () => {
      if (hasNext && allItems.length > 0) {
        prefetchNextPageDebounced(allItems, currentPage, itemsPerPage)
      }
    },
    { enabled: hasNext && allItems.length > 0 }
  )

  // Prefetch previous page on hover
  const prevPrefetch = useHoverPrefetch(
    () => {
      if (hasPrevious && allItems.length > 0) {
        prefetchPreviousPageDebounced(allItems, currentPage, itemsPerPage)
      }
    },
    { enabled: hasPrevious && allItems.length > 0 }
  )

  const handlePrevious = () => {
    if (hasPrevious) {
      onPageChange(currentPage - 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleNext = () => {
    if (hasNext) {
      onPageChange(currentPage + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handlePageClick = (page: number) => {
    onPageChange(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Generate page numbers to display (Sliding Window logic)
  const getPageNumbers = () => {
    // If total pages is 7 or less, show all
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1)
    }

    // Determine window start/end
    // We always want to show 7 items total including ellipses if needed, but the prompt says "7 pages at a time".
    // Let's interpret this as a sliding window of numbers centered on current page + ends.
    
    // Pattern: [1] ... [current-1] [current] [current+1] ... [last]
    
    const pages: (number | string)[] = []
    
    if (currentPage <= 4) {
      // Start of list: 1 2 3 4 5 ... 100
      for (let i = 1; i <= 5; i++) pages.push(i)
      pages.push('...')
      pages.push(totalPages)
    } else if (currentPage >= totalPages - 3) {
      // End of list: 1 ... 96 97 98 99 100
      pages.push(1)
      pages.push('...')
      for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i)
    } else {
      // Middle of list: 1 ... 4 5 6 ... 100
      pages.push(1)
      pages.push('...')
      pages.push(currentPage - 1)
      pages.push(currentPage)
      pages.push(currentPage + 1)
      pages.push('...')
      pages.push(totalPages)
    }
    
    return pages
  }

  if (totalPages <= 1) {
    return null // No pagination needed
  }

  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      {/* Previous Button */}
      <button
        onClick={handlePrevious}
        onMouseEnter={prevPrefetch.onMouseEnter}
        onMouseLeave={prevPrefetch.onMouseLeave}
        disabled={!hasPrevious}
        className="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-navy-100 bg-white text-navy-900 shadow-sm transition-all hover:border-coral-200 hover:text-coral-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-navy-100 disabled:hover:text-navy-900"
        title="Previous Page"
      >
        <CaretLeft className="h-5 w-5" weight="bold" />
      </button>

      {/* Page Numbers */}
      <div className="flex items-center gap-1.5 rounded-full bg-white px-2 py-1 shadow-sm border border-navy-50">
        {getPageNumbers().map((page, index) =>
          typeof page === 'number' ? (
            <button
              key={index}
              onClick={() => handlePageClick(page)}
              className={`h-8 w-8 rounded-full text-sm font-bold transition-all ${
                currentPage === page
                  ? 'bg-navy-900 text-white shadow-md shadow-navy-900/20'
                  : 'text-navy-600 hover:bg-navy-50'
              }`}
            >
              {page}
            </button>
          ) : (
            <span key={index} className="px-1 text-navy-300 font-bold select-none">
              {page}
            </span>
          )
        )}
      </div>

      {/* Next Button */}
      <button
        onClick={handleNext}
        onMouseEnter={nextPrefetch.onMouseEnter}
        onMouseLeave={nextPrefetch.onMouseLeave}
        disabled={!hasNext}
        className="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-navy-100 bg-white text-navy-900 shadow-sm transition-all hover:border-coral-200 hover:text-coral-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-navy-100 disabled:hover:text-navy-900"
        title="Next Page"
      >
        <CaretRight className="h-5 w-5" weight="bold" />
      </button>
    </div>
  )
}

/**
 * Compact pagination (for mobile)
 */
export function PaginationCompact({
  currentPage,
  totalPages,
  onPageChange,
  className = '',
}: Omit<PaginationProps, 'itemsPerPage' | 'allItems'>) {
  const hasPrevious = currentPage > 1
  const hasNext = currentPage < totalPages

  if (totalPages <= 1) {
    return null
  }

  return (
    <div className={`flex items-center justify-between ${className}`}>
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={!hasPrevious}
        className="rounded-full bg-white p-2.5 text-navy-900 shadow-sm border border-navy-50 disabled:opacity-30 disabled:border-transparent disabled:shadow-none"
      >
        <CaretLeft className="h-5 w-5" weight="bold" />
      </button>

      <span className="text-sm font-bold text-navy-700 font-display">
        Page {currentPage} of {totalPages}
      </span>

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={!hasNext}
        className="rounded-full bg-white p-2.5 text-navy-900 shadow-sm border border-navy-50 disabled:opacity-30 disabled:border-transparent disabled:shadow-none"
      >
        <CaretRight className="h-5 w-5" weight="bold" />
      </button>
    </div>
  )
}

/**
 * Page info display
 */
export function PageInfo({
  currentPage,
  itemsPerPage,
  totalItems,
  className = '',
}: {
  currentPage: number
  itemsPerPage: number
  totalItems: number
  className?: string
}) {
  const start = (currentPage - 1) * itemsPerPage + 1
  const end = Math.min(currentPage * itemsPerPage, totalItems)

  return (
    <div className={`text-sm text-gray-600 ${className}`}>
      Showing <span className="font-medium text-gray-900">{start}</span> to{' '}
      <span className="font-medium text-gray-900">{end}</span> of{' '}
      <span className="font-medium text-gray-900">{totalItems}</span> items
    </div>
  )
}
