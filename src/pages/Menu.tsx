import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AlertCircle, Search, SlidersHorizontal, X } from 'lucide-react'
import { useMenu, useConfig } from '../context'
import {
  MenuCard,
  MenuCardSkeleton,
  MenuGrid,
  MenuRow,
  MenuFilters,
  MenuCategories,
  SearchBar,
  Pagination,
  PageInfo,
} from '../components/menu'
import { BottomSheet } from '../components/common/BottomSheet'

export function MenuPage() {
  const { config } = useConfig()
  const {
    filteredItems,
    isLoading,
    error,
    filters,
    setFilters,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    itemsPerPage,
    totalPages,
    clearFilters,
  } = useMenu()

  const [showFilters, setShowFilters] = useState(false)
  const location = useLocation()

  // Prevent body scroll when filters are open
  useEffect(() => {
    if (showFilters) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [showFilters])

  // Sync URL params with filters
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const categoryParam = params.get('category')
    
    if (categoryParam) {
      setFilters({ ...filters, category: categoryParam as any })
    } else {
      // Clear category filter if not in URL (optional, but good for "Back" button)
      // We need to be careful not to clear OTHER filters if we only want to sync category.
      // But if we want exact sync:
      if (filters.category) {
         setFilters({ ...filters, category: undefined })
      }
    }
  }, [location.search, setFilters]) // Remove 'filters' from dep array to avoid loops, or handle carefully. 
  // Actually, 'setFilters' is stable. 'location.search' changes on navigation.
  // But if I call setFilters, does it change location? No, not yet.
  
  // Get current page items
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentPageItems = filteredItems.slice(startIndex, endIndex)

  // Reset to page 1 when filters/search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [filters, searchQuery, setCurrentPage])

  // Get categories from config or use defaults
  const categories = config.filters?.categories || [
    { value: 'veg', label: 'Vegetarian', description: 'Vegetarian dishes' },
    { value: 'nonveg', label: 'Non-Veg', description: 'Non-vegetarian dishes' },
  ]

  const activeFilterCount = [
    filters.category,
    filters.dietaryTag,
    filters.showOnlyPopular,
    filters.showOnlyAvailable,
  ].filter(Boolean).length

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {/* Central Command Center - Sticky */}
      <div className="sticky top-[64px] z-30 bg-white/95 backdrop-blur-xl border-b border-gray-200 shadow-sm transition-all">
         <div className="mx-auto max-w-[1920px] px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex flex-col gap-4">
               {/* Top Row: Search & Filter */}
               <div className="flex items-center gap-4">
                  <div className="flex-1 max-w-2xl mx-auto w-full relative">
                    <div className="flex items-center gap-3">
                        <SearchBar
                            value={searchQuery}
                            onChange={setSearchQuery}
                            placeholder="Search for dishes, ingredients..."
                            resultsCount={searchQuery ? filteredItems.length : undefined}
                            className="flex-1"
                        />
                        <button 
                            onClick={() => setShowFilters(true)}
                            className={`relative flex items-center gap-2 px-4 py-3 rounded-xl border font-semibold transition-all duration-200 ${
                                activeFilterCount > 0 
                                    ? 'bg-primary-50 border-primary-200 text-primary-700 hover:bg-primary-100' 
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300'
                            }`}
                        >
                            <SlidersHorizontal className="h-5 w-5" />
                            <span className="hidden sm:inline">Filters</span>
                            {activeFilterCount > 0 && (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-[10px] text-white">
                                    {activeFilterCount}
                                </span>
                            )}
                        </button>
                    </div>
                  </div>
               </div>

               {/* Bottom Row: Categories */}
               <div className="border-t border-gray-100 pt-3 md:border-none md:pt-0">
                   <div className="max-w-6xl mx-auto">
                     <MenuCategories 
                        filters={filters} 
                        onFiltersChange={setFilters}
                        categories={categories}
                     />
                   </div>
               </div>
            </div>
         </div>
      </div>

      <div className="mx-auto max-w-[1920px] px-4 sm:px-6 lg:px-8 pt-8">
          <main className="min-w-0">
             {/* Results Count & Sort */}
             <div className="mb-6 flex items-center justify-between">
                <p className="text-gray-500 font-medium">
                   Showing <span className="text-gray-900 font-bold">{filteredItems.length}</span> results
                   {filters.category && <span> in <span className="text-primary-600 font-bold capitalize">{filters.category}</span></span>}
                </p>
                {(activeFilterCount > 0 || searchQuery) && (
                     <button onClick={clearFilters} className="text-sm font-semibold text-red-600 hover:text-red-700 hover:underline">
                        Clear all filters
                     </button>
                )}
             </div>

            {/* Loading State */}
            {isLoading && (
              <div className="space-y-6">
                <MenuRow>
                  {[...Array(itemsPerPage)].map((_, i) => (
                    <MenuCardSkeleton key={i} />
                  ))}
                </MenuRow>
              </div>
            )}

            {/* Error State */}
            {error && !isLoading && (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-red-100 bg-red-50/50 p-12 text-center">
                <div className="mb-4 rounded-full bg-red-100 p-4">
                  <AlertCircle className="h-8 w-8 text-red-500" />
                </div>
                <h3 className="mb-2 text-xl font-bold text-gray-900">Unable to Load Menu</h3>
                <p className="mb-6 text-gray-600 max-w-md">{error}</p>
                <button onClick={() => window.location.reload()} className="btn-primary">
                  Try Again
                </button>
              </div>
            )}

            {/* Empty State (No Results) */}
            {!isLoading && !error && filteredItems.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                  <Search className="h-10 w-10" />
                </div>
                <h3 className="mb-2 text-2xl font-bold text-gray-900">No dishes found</h3>
                <p className="mb-8 text-gray-500 max-w-sm mx-auto">
                  We couldn't find anything matching your filters. Try a different search term or category.
                </p>
                <button onClick={clearFilters} className="btn-secondary px-8">
                  View Full Menu
                </button>
              </div>
            )}

            {/* Menu Items Grid */}
            {!isLoading && !error && currentPageItems.length > 0 && (
              <div className="space-y-12">
                <MenuGrid>
                  {currentPageItems.map(item => (
                    <MenuCard key={item.id} item={item} />
                  ))}
                </MenuGrid>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex flex-col items-center gap-4 border-t border-gray-200 pt-8">
                    <PageInfo
                      currentPage={currentPage}
                      itemsPerPage={itemsPerPage}
                      totalItems={filteredItems.length}
                    />
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      itemsPerPage={itemsPerPage}
                      allItems={filteredItems}
                      onPageChange={setCurrentPage}
                    />
                  </div>
                )}
              </div>
            )}
          </main>
      </div>

      {/* Filters - Mobile Bottom Sheet */}
      <div className="md:hidden">
        <BottomSheet isOpen={showFilters} onClose={() => setShowFilters(false)} title="Filters">
          <div className="space-y-6">
            <MenuFilters
              filters={filters}
              onFiltersChange={(newFilters) => setFilters(newFilters)}
              categories={config.filters?.categories}
              dietaryTags={config.filters?.dietaryTags}
            />

            {/* Pro Tip */}
            <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
              <div className="flex gap-3">
                <div className="bg-blue-100 p-2 rounded-full h-fit text-blue-600">
                  <Search className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-blue-900 text-sm">Pro Tip</h4>
                  <p className="text-blue-700 text-sm mt-1">
                    You can combine filters! Try selecting "Veg" + "Spicy" to find exactly what you want.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={clearFilters}
                className="flex-1 py-3 px-4 rounded-xl font-semibold text-gray-700 hover:bg-gray-100 border border-gray-200 transition-colors min-h-[2.75rem]"
              >
                Clear All
              </button>
              <button
                onClick={() => setShowFilters(false)}
                className="flex-[2] py-3 px-4 rounded-xl font-semibold text-white bg-primary-600 hover:bg-primary-700 shadow-lg shadow-primary-500/30 transition-all active:scale-95 min-h-[2.75rem]"
              >
                Show {filteredItems.length} Results
              </button>
            </div>
          </div>
        </BottomSheet>
      </div>

      {/* Filters - Desktop Drawer */}
      {showFilters && (
        <div className="hidden md:block fixed inset-0 z-50 overflow-hidden">
          <div
            className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity"
            onClick={() => setShowFilters(false)}
          />

          <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col animate-slide-left border-l border-gray-100">
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white z-10">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Filters</h3>
                <p className="text-sm text-gray-500 mt-1">Refine your menu selection</p>
              </div>
              <button
                onClick={() => setShowFilters(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors min-h-[2.75rem] min-w-[2.75rem]"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <MenuFilters
                    filters={filters}
                    onFiltersChange={(newFilters) => setFilters(newFilters)}
                    categories={config.filters?.categories}
                    dietaryTags={config.filters?.dietaryTags}
                  />
                </div>

                {/* Tips or Extra Info */}
                <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                  <div className="flex gap-3">
                    <div className="bg-blue-100 p-2 rounded-full h-fit text-blue-600">
                      <Search className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-900 text-sm">Pro Tip</h4>
                      <p className="text-blue-700 text-sm mt-1">
                        You can combine filters! Try selecting "Veg" + "Spicy" to find exactly what you want.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-6 border-t border-gray-100 bg-white z-10 flex gap-4">
              <button
                onClick={clearFilters}
                className="flex-1 py-3 px-4 rounded-xl font-semibold text-gray-700 hover:bg-gray-100 border border-gray-200 transition-colors min-h-[2.75rem]"
              >
                Clear All
              </button>
              <button
                onClick={() => setShowFilters(false)}
                className="flex-[2] py-3 px-4 rounded-xl font-semibold text-white bg-primary-600 hover:bg-primary-700 shadow-lg shadow-primary-500/30 transition-all active:scale-95 min-h-[2.75rem]"
              >
                Show {filteredItems.length} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MenuPage