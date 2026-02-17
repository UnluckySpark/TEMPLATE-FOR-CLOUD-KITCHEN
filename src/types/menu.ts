export interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  categories: string[] // Comma-separated in CSV, parsed to array
  dietaryTags: string[] // Comma-separated in CSV, parsed to array
  imageUrl: string
  popular: boolean
  available: boolean
}

export type Category =
  | 'veg'
  | 'nonveg'
  | 'vegan'
  | 'eggetarian'
  | 'starters'
  | 'mains'
  | 'breads'
  | 'rice'
  | 'desserts'
  | 'beverages'
  | 'combos'
  | 'bestseller'
  | 'general'

export type DietaryTag = 'jain' | 'vegan' | 'glutenFree' | 'nutFree' | 'spicy' | 'mild' | 'general'

export interface MenuFilters {
  category?: Category
  dietaryTag?: DietaryTag
  searchQuery?: string
  showOnlyPopular?: boolean
  showOnlyAvailable?: boolean
}
