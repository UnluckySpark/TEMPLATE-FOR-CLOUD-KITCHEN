/**
 * CSV Parser Utility
 * Parses Google Sheets CSV export to MenuItem objects
 */

import Papa from 'papaparse'
import type { MenuItem } from '../types/menu'

interface CSVRow {
  id?: string // Optional - will be auto-generated if not provided
  name: string
  description: string
  price: string
  categories: string
  dietaryTags: string
  imageUrl: string
  popular: string
  available: string
}

/**
 * Parse comma-separated values into array
 * @param value - Comma-separated string
 * @returns Array of trimmed values (lowercase)
 */
function parseCommaSeparated(value: string): string[] {
  if (!value || value.trim() === '') {
    return ['general']
  }

  return value
    .split(',')
    .map(item => item.trim().toLowerCase())
    .filter(item => item !== '')
}

/**
 * Parse boolean value from CSV
 * @param value - String value (TRUE/FALSE)
 * @returns Boolean
 */
function parseBoolean(value: string): boolean {
  return value.toUpperCase() === 'TRUE'
}

/**
 * Generate a unique ID from item name
 * @param name - Item name
 * @param index - Row index for uniqueness
 * @returns Generated ID
 */
function generateItemId(name: string, index: number): string {
  // Handle undefined or empty names
  if (!name || name.trim() === '') {
    return `item-unknown-${index}`
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `item-${slug}-${index}`
}

/**
 * Parse single CSV row to MenuItem
 * @param row - CSV row data
 * @param index - Row index for ID generation
 * @returns MenuItem object
 */
function parseMenuItem(row: CSVRow, index: number): MenuItem {
  // Use provided ID or auto-generate from name
  const id = row.id?.trim() || generateItemId(row.name, index)

  return {
    id,
    name: row.name.trim(),
    description: row.description.trim(),
    price: parseFloat(row.price),
    categories: parseCommaSeparated(row.categories),
    dietaryTags: parseCommaSeparated(row.dietaryTags),
    imageUrl: row.imageUrl.trim(),
    popular: parseBoolean(row.popular),
    available: parseBoolean(row.available),
  }
}

/**
 * Parse CSV string to MenuItem array
 * @param csvText - Raw CSV text from Google Sheets
 * @returns Array of MenuItems
 */
export function parseMenuCSV(csvText: string): MenuItem[] {
  try {
    const result = Papa.parse<CSVRow>(csvText, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header: string) => header.trim(),
    })

    if (result.errors.length > 0) {
      console.warn('CSV parsing warnings:', result.errors)
    }

    return result.data
      .filter((row, index) => {
        // Skip rows with missing required fields
        if (!row.name || !row.name.trim()) {
          console.warn(`Skipping row ${index + 1}: missing name`)
          return false
        }
        if (!row.price || row.price.trim() === '') {
          console.warn(`Skipping row ${index + 1}: missing price for "${row.name}"`)
          return false
        }
        return true
      })
      .map((row, index) => parseMenuItem(row, index))
      .filter(item => {
        // Validate parsed items
        if (!item.name || !item.price || !item.imageUrl) {
          console.warn('Invalid menu item (missing required fields):', item)
          return false
        }

        // Validate price is a valid number
        if (isNaN(item.price) || item.price <= 0) {
          console.warn('Invalid price for item:', item)
          return false
        }

        return true
      })
  } catch (error) {
    console.error('CSV parsing failed:', error)
    throw new Error('Failed to parse menu CSV')
  }
}

/**
 * Helper functions for filtering menu items
 */
export const menuHelpers = {
  /**
   * Check if item has specific category
   */
  hasCategory(item: MenuItem, category: string): boolean {
    return item.categories.includes(category.toLowerCase())
  },

  /**
   * Check if item has specific dietary tag
   */
  hasDietaryTag(item: MenuItem, tag: string): boolean {
    return item.dietaryTags.includes(tag.toLowerCase())
  },

  /**
   * Filter items by category
   */
  filterByCategory(items: MenuItem[], category: string): MenuItem[] {
    return items.filter(item => this.hasCategory(item, category))
  },

  /**
   * Filter items by dietary tag
   */
  filterByDietaryTag(items: MenuItem[], tag: string): MenuItem[] {
    return items.filter(item => this.hasDietaryTag(item, tag))
  },

  /**
   * Filter popular items
   */
  filterPopular(items: MenuItem[]): MenuItem[] {
    return items.filter(item => item.popular)
  },

  /**
   * Filter available items
   */
  filterAvailable(items: MenuItem[]): MenuItem[] {
    return items.filter(item => item.available)
  },

  /**
   * Search items by name or description
   */
  search(items: MenuItem[], query: string): MenuItem[] {
    const lowerQuery = query.toLowerCase()
    return items.filter(
      item =>
        item.name.toLowerCase().includes(lowerQuery) ||
        item.description.toLowerCase().includes(lowerQuery)
    )
  },
}
