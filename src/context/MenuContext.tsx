/**
 * Menu Context
 * Manages menu data, filtering, and search
 */

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import type { ReactNode } from 'react'
import { getMenu } from '../services/menuService'
import { menuHelpers } from '../utils/csvParser'
import { usePolling } from '../hooks/usePolling'
import { ResyncOverlay } from '../components/common'
import type { MenuItem, MenuFilters } from '../types/menu'

interface MenuContextValue {
  // Menu data
  menuItems: MenuItem[]
  filteredItems: MenuItem[]
  isLoading: boolean
  error: string | null

  // Filtering & search
  filters: MenuFilters
  setFilters: (filters: MenuFilters) => void
  searchQuery: string
  setSearchQuery: (query: string) => void

  // Actions
  refreshMenu: () => Promise<void>
  clearFilters: () => void

  // Pagination
  currentPage: number
  setCurrentPage: (page: number) => void
  itemsPerPage: number
  totalPages: number
}

const MenuContext = createContext<MenuContextValue | undefined>(undefined)

interface MenuProviderProps {
  children: ReactNode
  pollingInterval?: number // Minutes
  itemsPerPage?: number
}

export function MenuProvider({
  children,
  pollingInterval = 15, // Changed from 30 to 15 minutes
  itemsPerPage: itemsPerPageProp = 12,
}: MenuProviderProps) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showResyncOverlay, setShowResyncOverlay] = useState(false)
  const [_menuSource, setMenuSource] = useState<string | null>(null) // Track menu data source (prefixed with _ to indicate intentionally unused)

  // Filters & search
  const [filters, setFilters] = useState<MenuFilters>({})
  const [searchQuery, setSearchQuery] = useState('')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = itemsPerPageProp

  /**
   * Fetch menu via API proxy (handles Google Sheets + XLSX fallback)
   */
  const fetchMenu = useCallback(async () => {
    // Always use API endpoint - it handles both Google Sheets and local XLSX
    const menuApiUrl = '/api/menu'

    try {
      setIsLoading(true)
      setError(null)

      const { items, hasChanged, source } = await getMenu(menuApiUrl)

      setMenuItems(items)
      setMenuSource(source || null) // Track data source (google-sheets or local-xlsx)

      if (hasChanged) {
        console.log('Menu loaded from:', source || 'unknown', '(cached by ISR)')
        // Show resync overlay if not initial load
        if (!isLoading) {
          setShowResyncOverlay(true)
        }
      }

      // Store in sessionStorage (unencrypted - public data)
      sessionStorage.setItem('menu_data', JSON.stringify(items))
      sessionStorage.setItem('menu_last_fetch', Date.now().toString())
      if (source) {
        sessionStorage.setItem('menu_source', source)
      }
    } catch (err) {
      console.error('Failed to fetch menu:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch menu')

      // Try to load from sessionStorage as fallback
      const cached = sessionStorage.getItem('menu_data')
      if (cached) {
        setMenuItems(JSON.parse(cached))
        console.log('Loaded menu from sessionStorage cache')
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Apply filters and search to menu items
   */
  const applyFiltersAndSearch = useCallback(() => {
    let result = [...menuItems]

    // Filter by category
    if (filters.category) {
      result = menuHelpers.filterByCategory(result, filters.category)
    }

    // Filter by dietary tag
    if (filters.dietaryTag) {
      result = menuHelpers.filterByDietaryTag(result, filters.dietaryTag)
    }

    // Filter popular items
    if (filters.showOnlyPopular) {
      result = menuHelpers.filterPopular(result)
    }

    // Filter available items
    if (filters.showOnlyAvailable) {
      result = menuHelpers.filterAvailable(result)
    }

    // Search by query
    if (searchQuery.trim()) {
      result = menuHelpers.search(result, searchQuery)
    }

    setFilteredItems(result)
    setCurrentPage(1) // Reset to first page when filters change
  }, [menuItems, filters, searchQuery])

  /**
   * Refresh menu (force fetch)
   */
  const refreshMenu = useCallback(async () => {
    await fetchMenu()
  }, [fetchMenu])

  /**
   * Clear all filters
   */
  const clearFilters = useCallback(() => {
    setFilters({})
    setSearchQuery('')
    setCurrentPage(1)
  }, [])

  // Fetch menu on mount
  useEffect(() => {
    fetchMenu()
  }, [fetchMenu])

  // Apply filters whenever they change
  useEffect(() => {
    applyFiltersAndSearch()
  }, [applyFiltersAndSearch])

  // Polling disabled - relying on ISR caching from API routes (15 min cache)
  usePolling('menu', fetchMenu, {
    interval: pollingInterval,
    enabled: false, // Disabled: ISR handles caching efficiently
  })

  // Calculate total pages (memoized)
  const totalPages = useMemo(
    () => Math.ceil(filteredItems.length / itemsPerPage),
    [filteredItems.length, itemsPerPage]
  )

  // Memoize context value to prevent unnecessary re-renders
  const value: MenuContextValue = useMemo(
    () => ({
      menuItems,
      filteredItems,
      isLoading,
      error,
      filters,
      setFilters,
      searchQuery,
      setSearchQuery,
      refreshMenu,
      clearFilters,
      currentPage,
      setCurrentPage,
      itemsPerPage,
      totalPages,
    }),
    [
      menuItems,
      filteredItems,
      isLoading,
      error,
      filters,
      setFilters,
      searchQuery,
      setSearchQuery,
      refreshMenu,
      clearFilters,
      currentPage,
      setCurrentPage,
      itemsPerPage,
      totalPages,
    ]
  )

  return (
    <MenuContext.Provider value={value}>
      {children}
      <ResyncOverlay
        show={showResyncOverlay}
        message="Updating menu..."
        onComplete={() => setShowResyncOverlay(false)}
      />
    </MenuContext.Provider>
  )
}

/**
 * Hook to use menu context
 */
export function useMenu() {
  const context = useContext(MenuContext)
  if (!context) {
    throw new Error('useMenu must be used within MenuProvider')
  }
  return context
}
