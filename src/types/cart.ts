import type { MenuItem } from './menu'

export interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  specialNotes?: string // Per-item special notes (e.g., "less spicy", "extra sauce")
  imageUrl?: string
  categories?: string[]
}

export interface Cart {
  items: CartItem[]
  updatedAt: number
}

export interface BillBreakdown {
  subtotal: number // Sum of (price × quantity) - tax already included!
  deliveryCharge: number
  total: number
  deliveryWaived: boolean
}

// Helper function to convert MenuItem to CartItem
export function menuItemToCartItem(item: MenuItem): CartItem {
  return {
    id: item.id,
    name: item.name,
    price: item.price,
    quantity: 1,
    imageUrl: item.imageUrl,
    categories: item.categories,
  }
}
