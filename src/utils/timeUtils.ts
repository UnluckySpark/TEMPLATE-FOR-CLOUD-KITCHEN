import type { BusinessInfo } from '../types/config'

/**
 * Parses a time string (e.g., "10:00 AM") into minutes from midnight
 * @param timeStr Time string
 * @param isClosing If true, 12:00 AM will be treated as 1440 (end of day)
 */
function parseTime(timeStr: string, isClosing: boolean = false): number {
  const normalized = timeStr.trim().toUpperCase()
  const match = normalized.match(/(\d+):(\d+)\s*(AM|PM)/)
  
  if (!match) return 0
  
  let hours = parseInt(match[1], 10)
  const minutes = parseInt(match[2], 10)
  const period = match[3]
  
  if (period === 'PM' && hours !== 12) hours += 12
  if (period === 'AM' && hours === 12) hours = 0
  
  let totalMinutes = hours * 60 + minutes
  
  // If it's 12:00 AM and it's the closing time, treat it as end of day (1440)
  // unless the opening time is also 0 (which would be handled by range logic)
  if (isClosing && totalMinutes === 0) {
    totalMinutes = 1440
  }
  
  return totalMinutes
}

/**
 * Checks if the current day falls within a day range string (e.g., "Monday - Friday")
 */
function isDayInRange(dayName: string, rangeStr: string): boolean {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const targetIndex = days.indexOf(dayName)
  
  // Clean up string
  const cleanRange = rangeStr.trim()
  
  // Handle simple case: "Monday"
  if (days.some(d => d.toLowerCase() === cleanRange.toLowerCase())) {
    return cleanRange.toLowerCase() === dayName.toLowerCase()
  }

  // Handle range: "Monday - Friday"
  if (cleanRange.includes('-')) {
    const [startDay, endDay] = cleanRange.split('-').map(s => s.trim())
    const startIndex = days.findIndex(d => d.toLowerCase().startsWith(startDay.toLowerCase()))
    const endIndex = days.findIndex(d => d.toLowerCase().startsWith(endDay.toLowerCase()))
    
    if (startIndex === -1 || endIndex === -1) return false

    if (startIndex <= endIndex) {
      return targetIndex >= startIndex && targetIndex <= endIndex
    } else {
      // Wrap around (e.g. Friday - Monday)
      return targetIndex >= startIndex || targetIndex <= endIndex
    }
  }
  
  // Handle list: "Monday, Wednesday, Friday"
  if (cleanRange.includes(',')) {
    return cleanRange.split(',').some(d => dayName.toLowerCase().startsWith(d.trim().toLowerCase()))
  }

  return false
}

export type ShopStatusState = 'open' | 'closed' | 'closing-soon'

/**
 * Checks if the shop is currently open based on business hours
 */
export function isShopOpen(business: BusinessInfo): { 
  state: ShopStatusState; 
  nextStatusTime: string; 
  statusText: string 
} {
  if (!business.hours || Object.keys(business.hours).length === 0) {
    return { state: 'open', nextStatusTime: '', statusText: 'Always Open' }
  }

  const now = new Date()
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const currentDay = days[now.getDay()]
  
  // Find hours for today by checking all keys
  let hoursStr: string | undefined
  for (const [key, value] of Object.entries(business.hours)) {
    if (isDayInRange(currentDay, key)) {
      hoursStr = value
      break
    }
  }

  if (!hoursStr || hoursStr.toLowerCase() === 'closed') {
    return { state: 'closed', nextStatusTime: 'Tomorrow', statusText: 'Closed Today' }
  }

  // Handle "24 Hours" or similar
  if (hoursStr.toLowerCase().includes('24 hours') || hoursStr.toLowerCase() === 'open') {
    return { state: 'open', nextStatusTime: '', statusText: 'Open 24 Hours' }
  }

  // Format expected: "10:00 AM - 10:00 PM" or "10:00 AM - 12:00 AM"
  const parts = hoursStr.split('-').map(p => p.trim())
  if (parts.length !== 2) {
    return { state: 'open', nextStatusTime: '', statusText: 'Open' }
  }

  const [openStr, closeStr] = parts
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  
  const openMinutes = parseTime(openStr, false)
  let closeMinutes = parseTime(closeStr, true)

  // Handle cross-midnight spans (e.g., 10:00 PM - 02:00 AM)
  const isCrossMidnight = closeMinutes <= openMinutes

  let isOpen = false
  if (isCrossMidnight) {
    // Open if current time is after open OR before close
    isOpen = currentMinutes >= openMinutes || currentMinutes < closeMinutes
  } else {
    // Standard range
    isOpen = currentMinutes >= openMinutes && currentMinutes < closeMinutes
  }

  if (isOpen) {
    // Calculate remaining time for "Closing soon"
    let remaining = 0
    if (isCrossMidnight && currentMinutes >= openMinutes) {
      remaining = (1440 - currentMinutes) + closeMinutes
    } else {
      remaining = closeMinutes - currentMinutes
    }

    if (remaining <= 60) {
      return { 
        state: 'closing-soon', 
        nextStatusTime: closeStr, 
        statusText: `Closing soon (${closeStr})` 
      }
    }
    
    return { 
      state: 'open', 
      nextStatusTime: closeStr, 
      statusText: `Open until ${closeStr}` 
    }
  } else {
    // Not open. Find if it opens later today or tomorrow
    if (currentMinutes < openMinutes && !isCrossMidnight) {
      return { 
        state: 'closed', 
        nextStatusTime: openStr, 
        statusText: `Opens at ${openStr}` 
      }
    } else {
      return { 
        state: 'closed', 
        nextStatusTime: 'Tomorrow', 
        statusText: 'Closed for the day' 
      }
    }
  }
}

/**
 * Gets a greeting based on current time
 */
export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}
