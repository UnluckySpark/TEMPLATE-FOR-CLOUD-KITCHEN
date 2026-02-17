/**
 * Bill Calculator Unit Tests
 * Tests for tax-inclusive billing logic
 */

import { describe, it, expect } from 'vitest'
import { calculateBill, formatCurrency } from '../utils/billCalculator'
import type { CartItem } from '../types/cart'
import type { AppConfig } from '../types/config'

// Mock config
const mockConfig: AppConfig = {
  business: {
    name: 'Test Kitchen',
    tagline: '',
    whatsappNumber: '919876543210',
  },
  pricing: {
    taxIncluded: true,
    currency: 'INR',
    minimumOrderValue: 200,
  },
  delivery: {
    chargesEnabled: false,
    homeDelivery: {
      enabled: true,
      charge: 40,
      freeAbove: 500,
    },
    trainDelivery: {
      enabled: true,
      charge: 50,
      freeAbove: 600,
      note: 'Platform fee included',
    },
  },
  platforms: {
    zomato: { enabled: false, url: '', name: 'Zomato', icon: 'zomato' },
    swiggy: { enabled: false, url: '', name: 'Swiggy', icon: 'swiggy' },
    railRestro: { enabled: false, url: '', name: 'RailRestro', icon: 'train' },
  },
  polling: {
    menuInterval: 30,
    configInterval: 15,
  },
  features: {
    prefetchEnabled: true,
    pwaEnabled: true,
    offlineMode: true,
  },
}

// Mock cart items
const createCartItem = (price: number, quantity: number): CartItem => ({
  id: 'item-001',
  name: 'Test Item',
  price,
  quantity,
  imageUrl: '',
})

describe('calculateBill', () => {
  describe('Subtotal Calculation', () => {
    it('calculates subtotal correctly for single item', () => {
      const items = [createCartItem(170, 1)]
      const bill = calculateBill(items, 'home', mockConfig)
      expect(bill.subtotal).toBe(170)
    })

    it('calculates subtotal correctly for multiple quantities', () => {
      const items = [createCartItem(170, 3)]
      const bill = calculateBill(items, 'home', mockConfig)
      expect(bill.subtotal).toBe(510)
    })

    it('calculates subtotal correctly for multiple items', () => {
      const items = [createCartItem(170, 2), createCartItem(180, 1)]
      const bill = calculateBill(items, 'home', mockConfig)
      expect(bill.subtotal).toBe(520) // (170 * 2) + (180 * 1)
    })

    it('handles decimal prices correctly', () => {
      const items = [createCartItem(99.5, 2)]
      const bill = calculateBill(items, 'home', mockConfig)
      expect(bill.subtotal).toBe(199)
    })
  })

  describe('Home Delivery Charges', () => {
    it('applies delivery charge for orders below threshold', () => {
      const items = [createCartItem(170, 2)] // ₹340
      const bill = calculateBill(items, 'home', mockConfig)
      expect(bill.deliveryCharge).toBe(40)
      expect(bill.total).toBe(380) // 340 + 40
      expect(bill.deliveryWaived).toBe(false)
    })

    it('applies free delivery for orders at threshold', () => {
      const items = [createCartItem(500, 1)] // ₹500
      const bill = calculateBill(items, 'home', mockConfig)
      expect(bill.deliveryCharge).toBe(0)
      expect(bill.total).toBe(500)
      expect(bill.deliveryWaived).toBe(true)
    })

    it('applies free delivery for orders above threshold', () => {
      const items = [createCartItem(170, 3)] // ₹510
      const bill = calculateBill(items, 'home', mockConfig)
      expect(bill.deliveryCharge).toBe(0)
      expect(bill.total).toBe(510)
      expect(bill.deliveryWaived).toBe(true)
    })
  })

  describe('Train Delivery Charges', () => {
    it('applies train delivery charge for orders below threshold', () => {
      const items = [createCartItem(170, 2)] // ₹340
      const bill = calculateBill(items, 'train', mockConfig)
      expect(bill.deliveryCharge).toBe(50)
      expect(bill.total).toBe(390) // 340 + 50
      expect(bill.deliveryWaived).toBe(false)
    })

    it('applies free train delivery at threshold', () => {
      const items = [createCartItem(600, 1)] // ₹600
      const bill = calculateBill(items, 'train', mockConfig)
      expect(bill.deliveryCharge).toBe(0)
      expect(bill.total).toBe(600)
      expect(bill.deliveryWaived).toBe(true)
    })

    it('applies free train delivery above threshold', () => {
      const items = [createCartItem(170, 4)] // ₹680
      const bill = calculateBill(items, 'train', mockConfig)
      expect(bill.deliveryCharge).toBe(0)
      expect(bill.total).toBe(680)
      expect(bill.deliveryWaived).toBe(true)
    })
  })

  describe('Tax-Inclusive Pricing (CRITICAL)', () => {
    it('does NOT add separate tax to subtotal', () => {
      const items = [createCartItem(170, 2)] // ₹340
      const bill = calculateBill(items, 'home', mockConfig)

      // Total should be: subtotal + delivery (NO TAX!)
      expect(bill.total).toBe(380) // 340 + 40, NOT 340 + tax + 40
    })

    it('ensures prices already include tax', () => {
      const items = [createCartItem(100, 1)]
      const bill = calculateBill(items, 'home', mockConfig)

      // If tax were separate, total would be higher
      // But it should just be: 100 + 40 = 140
      expect(bill.total).toBe(140)
    })
  })

  describe('Minimum Order Value', () => {
    it('marks order as meeting minimum when above threshold', () => {
      const items = [createCartItem(250, 1)] // ₹250
      const bill = calculateBill(items, 'home', mockConfig)
      expect(bill.meetsMinimum).toBe(true)
    })

    it('marks order as not meeting minimum when below threshold', () => {
      const items = [createCartItem(150, 1)] // ₹150
      const bill = calculateBill(items, 'home', mockConfig)
      expect(bill.meetsMinimum).toBe(false)
    })

    it('marks order as meeting minimum when at threshold', () => {
      const items = [createCartItem(200, 1)] // ₹200
      const bill = calculateBill(items, 'home', mockConfig)
      expect(bill.meetsMinimum).toBe(true)
    })
  })

  describe('Edge Cases', () => {
    it('handles empty cart', () => {
      const bill = calculateBill([], 'home', mockConfig)
      expect(bill.subtotal).toBe(0)
      expect(bill.deliveryCharge).toBe(40) // Still charges delivery
      expect(bill.total).toBe(40)
    })

    it('handles very large orders', () => {
      const items = [createCartItem(1000, 10)] // ₹10,000
      const bill = calculateBill(items, 'home', mockConfig)
      expect(bill.subtotal).toBe(10000)
      expect(bill.deliveryCharge).toBe(0) // Free delivery
      expect(bill.total).toBe(10000)
    })
  })
})

describe('formatCurrency', () => {
  it('formats integer amounts correctly with 2 decimal places', () => {
    expect(formatCurrency(100)).toBe('₹100.00')
    expect(formatCurrency(1000)).toBe('₹1000.00')
  })

  it('formats decimal amounts correctly', () => {
    expect(formatCurrency(99.5)).toBe('₹99.50')
    expect(formatCurrency(1234.56)).toBe('₹1234.56')
  })

  it('handles zero correctly', () => {
    expect(formatCurrency(0)).toBe('₹0.00')
  })

  it('handles large amounts', () => {
    expect(formatCurrency(100000)).toBe('₹100000.00')
    expect(formatCurrency(1000000)).toBe('₹1000000.00')
  })

  it('formats without symbol when specified', () => {
    expect(formatCurrency(100, false)).toBe('100.00')
  })
})
