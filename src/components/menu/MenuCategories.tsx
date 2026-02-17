import { useRef, useEffect, useState } from 'react'
import { CaretRight, Check, Plant, ForkKnife, Coffee, Cake, Pizza, BowlFood, Star, Leaf, Hamburger, Package, Bread, Flame } from '@phosphor-icons/react'
import type { MenuFilters as MenuFiltersType } from '../../types/menu'

interface MenuCategoriesProps {
  filters: MenuFiltersType
  onFiltersChange: (filters: MenuFiltersType) => void
  categories: Array<{ value: string; label: string; icon?: any; color?: string }>
}

export function MenuCategories({ filters, onFiltersChange, categories }: MenuCategoriesProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  // Map of icons for professional look (each category gets unique icon)
  const iconMap: Record<string, any> = {
    veg: Plant,
    nonveg: ForkKnife,
    vegan: Leaf,
    eggetarian: BowlFood,
    dessert: Cake,
    beverages: Coffee,
    pizza: Pizza,
    mains: Hamburger,      // Unique icon for mains
    bestseller: Star,
    combos: Package,       // Unique icon for combos
    rice: Flame,           // Represents hot cooked rice
    breads: Bread,         // Unique icon for breads
  }

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current
      setCanScrollLeft(scrollLeft > 0)
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5) // 5px buffer
    }
  }

  useEffect(() => {
    const container = scrollContainerRef.current
    if (container) {
      container.addEventListener('scroll', checkScroll)
      checkScroll() // Initial check
      window.addEventListener('resize', checkScroll) // Check on resize too
      return () => {
        container.removeEventListener('scroll', checkScroll)
        window.removeEventListener('resize', checkScroll)
      }
    }
  }, [categories]) // Re-check when categories change

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current
      const scrollAmount = container.clientWidth / 2 // Scroll half width
      container.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      })
    }
  }

  const handleCategoryClick = (category: string) => {
    onFiltersChange({
      ...filters,
      category: filters.category === category ? undefined : (category as any),
    })
  }

  return (
    <div className="relative group w-full">
      {/* Left Scroll Button */}
      {canScrollLeft && (
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 h-10 w-10 flex items-center justify-center rounded-full bg-white shadow-md border border-gray-100 text-gray-600 hover:text-navy-900 transition-all active:scale-95 hidden md:flex"
          aria-label="Scroll left"
        >
          <CaretRight className="h-5 w-5 rotate-180" weight="bold" />
        </button>
      )}

      {/* Categories Scroll Container */}
      <div
        ref={scrollContainerRef}
        className="no-scrollbar flex items-center gap-3 overflow-x-auto scroll-smooth py-2 px-4 md:px-12"
      >
        <button
          onClick={() => onFiltersChange({ ...filters, category: undefined })}
          className={`flex-shrink-0 flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold tracking-tight transition-all duration-200 ${
            !filters.category
              ? 'bg-navy-900 text-white shadow-md'
              : 'bg-white text-gray-600 hover:text-navy-900 border border-gray-200 hover:border-gray-300'
          }`}
        >
          All Items
        </button>

        {categories.map((category) => {
          const isActive = filters.category === category.value
          const Icon = iconMap[category.value] || ForkKnife
          
          return (
            <button
              key={category.value}
              onClick={() => handleCategoryClick(category.value)}
              className={`flex-shrink-0 flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold tracking-tight transition-all duration-200 ${
                isActive 
                  ? 'bg-navy-900 text-white shadow-md'
                  : 'bg-white text-gray-600 hover:text-navy-900 border border-gray-200 hover:border-gray-300'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-coral-400' : 'text-gray-400'}`} weight={isActive ? "fill" : "regular"} />
              <span>{category.label}</span>
              {isActive && <Check className="h-3 w-3 stroke-[3] ml-1" weight="bold" />}
            </button>
          )
        })}
      </div>

      {/* Right Scroll Button */}
      {canScrollRight && (
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 h-10 w-10 flex items-center justify-center rounded-full bg-white shadow-md border border-gray-100 text-gray-600 hover:text-navy-900 transition-all active:scale-95 hidden md:flex"
          aria-label="Scroll right"
        >
          <CaretRight className="h-5 w-5" weight="bold" />
        </button>
      )}
    </div>
  )
}
