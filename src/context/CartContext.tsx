/**
 * Cart Context
 * Manages shopping cart with encrypted localStorage persistence
 */

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import type { ReactNode } from 'react'
import { cartStorage, initStorage } from '../services/storageService'
import type { Cart, CartItem } from '../types/cart'

interface CartContextValue {
  // Cart data
  cart: Cart
  itemCount: number
  isEmpty: boolean

  // Actions
  addItem: (item: CartItem) => void
  removeItem: (itemId: string) => void
  updateQuantity: (itemId: string, quantity: number) => void
  updateNotes: (itemId: string, notes: string) => void
  clearCart: () => void

  // Loading state
  isLoading: boolean
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

interface CartProviderProps {
  children: ReactNode
}

export function CartProvider({ children }: CartProviderProps) {
  const [cart, setCart] = useState<Cart>({
    items: [],
    updatedAt: Date.now(),
  })
  const [isLoading, setIsLoading] = useState(true)

  /**
   * Initialize storage and load cart from localStorage
   */
  useEffect(() => {
    const loadCart = async () => {
      try {
        // Initialize encryption
        await initStorage()

        // Load cart from encrypted localStorage
        const savedCart = await cartStorage.get()

        if (savedCart) {
          setCart(savedCart)
          console.log('Cart loaded from localStorage:', savedCart.items.length, 'items')
        }
      } catch (error) {
        console.error('Failed to load cart:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadCart()
  }, [])

  /**
   * Save cart to encrypted localStorage whenever it changes
   */
  useEffect(() => {
    if (!isLoading) {
      const saveCart = async () => {
        try {
          await cartStorage.set(cart)
        } catch (error) {
          console.error('Failed to save cart:', error)
        }
      }

      saveCart()
    }
  }, [cart, isLoading])

  /**
   * Add item to cart
   */
  const addItem = useCallback((item: CartItem) => {
    setCart(prevCart => {
      const existingItem = prevCart.items.find(i => i.id === item.id)

      if (existingItem) {
        // Update quantity if item already exists
        return {
          items: prevCart.items.map(i =>
            i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i
          ),
          updatedAt: Date.now(),
        }
      } else {
        // Add new item
        return {
          items: [...prevCart.items, item],
          updatedAt: Date.now(),
        }
      }
    })
  }, [])

  /**
   * Remove item from cart
   */
  const removeItem = useCallback((itemId: string) => {
    setCart(prevCart => ({
      items: prevCart.items.filter(item => item.id !== itemId),
      updatedAt: Date.now(),
    }))
  }, [])

  /**
   * Update item quantity
   */
  const updateQuantity = useCallback(
    (itemId: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(itemId)
        return
      }

      setCart(prevCart => ({
        items: prevCart.items.map(item => (item.id === itemId ? { ...item, quantity } : item)),
        updatedAt: Date.now(),
      }))
    },
    [removeItem]
  )

  /**
   * Update item special notes
   */
  const updateNotes = useCallback((itemId: string, notes: string) => {
    setCart(prevCart => ({
      items: prevCart.items.map(item =>
        item.id === itemId ? { ...item, specialNotes: notes } : item
      ),
      updatedAt: Date.now(),
    }))
  }, [])

  /**
   * Clear entire cart
   */
  const clearCart = useCallback(() => {
    setCart({
      items: [],
      updatedAt: Date.now(),
    })
  }, [])

  // Calculate derived values (memoized)
  const itemCount = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.quantity, 0),
    [cart.items]
  )

  const isEmpty = useMemo(() => cart.items.length === 0, [cart.items])

  // Memoize context value to prevent unnecessary re-renders
  const value: CartContextValue = useMemo(
    () => ({
      cart,
      itemCount,
      isEmpty,
      addItem,
      removeItem,
      updateQuantity,
      updateNotes,
      clearCart,
      isLoading,
    }),
    [cart, itemCount, isEmpty, addItem, removeItem, updateQuantity, updateNotes, clearCart, isLoading]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

/**
 * Hook to use cart context
 */
export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}
