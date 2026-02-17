import { Check, Star, Eye, Info, Fire, Plant, ForkKnife, Coffee, Cake, BowlFood, Leaf, Sparkle, Hamburger, Package, Bread, Flame } from '@phosphor-icons/react'
import type { MenuFilters as MenuFiltersType } from '../../types/menu'
import type { FilterOption } from '../../types/config'

interface MenuFiltersProps {
  filters: MenuFiltersType
  onFiltersChange: (filters: MenuFiltersType) => void
  categories?: FilterOption[]
  dietaryTags?: FilterOption[]
}

export function MenuFilters({
  filters,
  onFiltersChange,
  categories: categoriesFromProps,
  dietaryTags: dietaryTagsFromProps,
}: MenuFiltersProps) {
  // Icon mapping for categories (each category gets unique icon)
  const categoryIconMap: Record<string, any> = {
    veg: Plant,
    nonveg: ForkKnife,
    vegan: Leaf,
    eggetarian: BowlFood,
    dessert: Cake,
    beverages: Coffee,
    mains: Hamburger,      // Unique icon for mains
    bestseller: Star,
    combos: Package,       // Unique icon for combos
    rice: Flame,           // Represents hot cooked rice
    breads: Bread,         // Unique icon for breads
  }

  // Color mapping for categories
  const categoryColorMap: Record<string, { color: string, bg: string }> = {
    veg: { color: 'text-emerald-600', bg: 'bg-emerald-50' },
    nonveg: { color: 'text-rose-600', bg: 'bg-rose-50' },
    vegan: { color: 'text-green-600', bg: 'bg-green-50' },
    eggetarian: { color: 'text-yellow-600', bg: 'bg-yellow-50' },
    dessert: { color: 'text-pink-600', bg: 'bg-pink-50' },
    beverages: { color: 'text-blue-600', bg: 'bg-blue-50' },
    mains: { color: 'text-navy-600', bg: 'bg-navy-50' },
    bestseller: { color: 'text-coral-600', bg: 'bg-coral-50' },
    combos: { color: 'text-amber-600', bg: 'bg-amber-50' },
    rice: { color: 'text-yellow-600', bg: 'bg-yellow-50' },
    breads: { color: 'text-orange-600', bg: 'bg-orange-50' },
  }

  // Icon mapping for dietary tags
  const dietaryIconMap: Record<string, any> = {
    spicy: Fire,
    mild: Sparkle,
    bland: Info,
    glutenFree: Info,
    nutFree: Info,
    jain: Plant,
  }

  // Color mapping for dietary tags
  const dietaryColorMap: Record<string, string> = {
    spicy: 'text-orange-500',
    mild: 'text-blue-400',
    bland: 'text-gray-400',
    glutenFree: 'text-amber-500',
    nutFree: 'text-amber-500',
    jain: 'text-green-500',
  }

  // Use provided categories or defaults
  const categories = (categoriesFromProps || [
    { value: 'veg', label: 'Vegetarian' },
    { value: 'nonveg', label: 'Non-Veg' },
  ]).map(cat => ({
    ...cat,
    icon: categoryIconMap[cat.value] || ForkKnife,
    color: categoryColorMap[cat.value]?.color || 'text-gray-600',
    bg: categoryColorMap[cat.value]?.bg || 'bg-gray-50',
  }))

  // Use provided dietary tags or defaults
  const dietaryTags = (dietaryTagsFromProps || [
    { value: 'spicy', label: 'Spicy' },
    { value: 'mild', label: 'Mild' },
  ]).map(tag => ({
    ...tag,
    icon: dietaryIconMap[tag.value] || Info,
    color: dietaryColorMap[tag.value] || 'text-gray-500',
  }))

  return (
    <div className="space-y-8 pr-2">
      {/* Quick Filters */}
      <section>
        <h4 className="mb-4 text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
          <Sparkle weight="fill" className="text-coral-500" />
          Preferences
        </h4>
        <div className="space-y-3">
          <button
            onClick={() => onFiltersChange({ ...filters, showOnlyPopular: !filters.showOnlyPopular })}
            className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all duration-300 group ${
              filters.showOnlyPopular
                ? 'border-coral-500 bg-coral-50 text-coral-700 shadow-sm'
                : 'border-gray-100 bg-white text-gray-600 hover:border-coral-200 hover:shadow-md'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl transition-colors ${filters.showOnlyPopular ? 'bg-white text-coral-500' : 'bg-gray-50 text-gray-400 group-hover:bg-coral-50 group-hover:text-coral-500'}`}>
                <Star size={18} weight={filters.showOnlyPopular ? "fill" : "regular"} />
              </div>
              <span className="text-sm font-bold">Popular Items</span>
            </div>
            <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors ${filters.showOnlyPopular ? 'border-coral-500 bg-coral-500 text-white' : 'border-gray-300'}`}>
               {filters.showOnlyPopular && <Check size={12} weight="bold" />}
            </div>
          </button>

          <button
            onClick={() => onFiltersChange({ ...filters, showOnlyAvailable: !filters.showOnlyAvailable })}
            className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all duration-300 group ${
              filters.showOnlyAvailable
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm'
                : 'border-gray-100 bg-white text-gray-600 hover:border-emerald-200 hover:shadow-md'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl transition-colors ${filters.showOnlyAvailable ? 'bg-white text-emerald-500' : 'bg-gray-50 text-gray-400 group-hover:bg-emerald-50 group-hover:text-emerald-500'}`}>
                <Eye size={18} weight={filters.showOnlyAvailable ? "fill" : "regular"} />
              </div>
              <span className="text-sm font-bold">Available Only</span>
            </div>
            <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors ${filters.showOnlyAvailable ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-gray-300'}`}>
               {filters.showOnlyAvailable && <Check size={12} weight="bold" />}
            </div>
          </button>
        </div>
      </section>

      {/* Categories Grid */}
      <section>
        <h4 className="mb-4 text-xs font-black uppercase tracking-widest text-gray-400">Category</h4>
        <div className="grid grid-cols-2 gap-3">
          {categories.map(category => {
            const isActive = filters.category === category.value
            const Icon = category.icon
            return (
              <button
                key={category.value}
                onClick={() => onFiltersChange({ ...filters, category: filters.category === category.value ? undefined : (category.value as any) })}
                className={`relative overflow-hidden flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border transition-all duration-300 text-center group ${
                  isActive
                    ? 'border-navy-900 bg-navy-900 text-white shadow-lg shadow-navy-900/20 scale-[1.02]'
                    : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200 hover:shadow-md hover:-translate-y-0.5'
                }`}
              >
                <div className={`p-2 rounded-full transition-colors ${isActive ? 'bg-white/10' : `${category.bg} group-hover:bg-white`}`}>
                  <Icon size={24} weight={isActive ? "fill" : "duotone"} className={isActive ? 'text-coral-400' : category.color} />
                </div>
                <span className="text-xs font-bold tracking-wide">{category.label}</span>
                {isActive && (
                  <div className="absolute top-2 right-2">
                    <Check size={12} weight="bold" className="text-white" />
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* Dietary Tags - Pill Design */}
      <section>
        <h4 className="mb-4 text-xs font-black uppercase tracking-widest text-gray-400">Dietary</h4>
        <div className="flex flex-wrap gap-2.5">
          {dietaryTags.map(tag => {
            const isActive = filters.dietaryTag === tag.value
            const Icon = tag.icon
            return (
              <button
                key={tag.value}
                onClick={() => onFiltersChange({ ...filters, dietaryTag: filters.dietaryTag === tag.value ? undefined : (tag.value as any) })}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold border transition-all duration-300 ${
                  isActive
                    ? 'border-coral-500 bg-coral-500 text-white shadow-md shadow-coral-500/20'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-coral-200 hover:bg-coral-50 hover:text-coral-600'
                }`}
              >
                <Icon size={14} weight={isActive ? "fill" : "bold"} className={isActive ? "text-white" : tag.color} />
                {tag.label}
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
