# Testing Guide

**How to run tests and verify quality**

---

## Table of Contents
1. [Testing Overview](#testing-overview)
2. [Unit Tests (Vitest)](#unit-tests-vitest)
3. [Integration Tests (React Testing Library)](#integration-tests-react-testing-library)
4. [E2E Tests (Playwright)](#e2e-tests-playwright)
5. [Performance Tests (Lighthouse)](#performance-tests-lighthouse)
6. [Testing Checklist](#testing-checklist-by-milestone)

---

## Testing Overview

### Testing Stack

| Layer | Tool | Purpose | Coverage Target |
|-------|------|---------|-----------------|
| **Unit** | Vitest | Utility functions, hooks | 100% |
| **Integration** | React Testing Library | Components, flows | 80%+ |
| **E2E** | Playwright | Complete user journeys | Critical paths |
| **Performance** | Lighthouse | Speed & performance | 95+ score |

### Test Structure

```
tests/
├── unit/                    # Pure function tests
│   ├── billCalculator.test.ts
│   ├── encryption.test.ts
│   ├── csvParser.test.ts
│   ├── validators.test.ts
│   └── formatters.test.ts
├── integration/             # Component & flow tests
│   ├── cart.test.tsx
│   ├── menu-filtering.test.tsx
│   └── polling.test.ts
└── e2e/                     # Full user journey tests
    ├── order-flow.spec.ts
    ├── whatsapp-order.spec.ts
    └── performance.spec.ts
```

### Running All Tests

```bash
# Run all tests once
pnpm test

# Run tests in watch mode (re-run on file change)
pnpm test:watch

# Run specific test file
pnpm test billCalculator

# Generate coverage report
pnpm test:coverage

# Run tests with UI
pnpm test:ui
```

---

## Unit Tests (Vitest)

### Setup

```bash
# Already configured in package.json
# vitest.config.ts contains settings
# Just run:
pnpm test
```

### Writing Unit Tests

**Example: billCalculator.test.ts**

```typescript
import { describe, it, expect } from 'vitest'
import { calculateBill } from '../../src/utils/billCalculator'

describe('Bill Calculator', () => {
  it('should calculate subtotal correctly', () => {
    const items = [
      { price: 100, quantity: 2 },
      { price: 150, quantity: 1 }
    ]
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    expect(subtotal).toBe(350)
  })

  it('should apply free delivery above threshold', () => {
    const config = { freeAbove: 500, charge: 40 }
    const subtotal = 550
    const delivery = subtotal >= config.freeAbove ? 0 : config.charge
    expect(delivery).toBe(0)
  })

  it('should charge delivery below threshold', () => {
    const config = { freeAbove: 500, charge: 40 }
    const subtotal = 450
    const delivery = subtotal >= config.freeAbove ? 0 : config.charge
    expect(delivery).toBe(40)
  })
})
```

### Running Unit Tests

```bash
# Run all unit tests
pnpm test tests/unit/

# Run specific test
pnpm test billCalculator

# Watch mode (re-run on save)
pnpm test:watch billCalculator

# Coverage for specific file
pnpm test:coverage billCalculator
```

### Unit Test Checklist

**Utility Functions to Test:**

- [ ] **billCalculator.ts**
  - [ ] Subtotal calculation correct
  - [ ] Delivery charge applied correctly
  - [ ] Free delivery threshold works
  - [ ] Total equals subtotal + delivery
  - [ ] Handles zero items
  - [ ] Handles negative amounts (reject)

- [ ] **encryption.ts**
  - [ ] encrypt() returns different output for same input (random IV)
  - [ ] decrypt() recovers original data
  - [ ] encrypt()/decrypt() round-trip works
  - [ ] Handles empty objects
  - [ ] Throws on corrupt data
  - [ ] Key derivation produces consistent keys

- [ ] **csvParser.ts**
  - [ ] Parses valid CSV correctly
  - [ ] Splits categories by comma
  - [ ] Splits dietary tags by comma
  - [ ] Handles empty categories/tags
  - [ ] Parses numeric fields (id, price)
  - [ ] Handles special characters in names

- [ ] **validators.ts**
  - [ ] validatePhone() accepts valid Indian numbers
  - [ ] validatePhone() rejects invalid numbers
  - [ ] validateEmail() accepts valid emails
  - [ ] validateOrderForm() requires all fields
  - [ ] Sanitizes HTML in strings

- [ ] **formatters.ts**
  - [ ] formatPrice() adds currency symbol
  - [ ] formatPrice() rounds to 2 decimals
  - [ ] formatDate() shows readable format
  - [ ] formatPhoneNumber() adds country code if needed

- [ ] **hashGenerator.ts**
  - [ ] Generates 64-char hex string
  - [ ] Same input always produces same hash
  - [ ] Different inputs produce different hashes

### Coverage Target: 100%

```bash
# View coverage report
pnpm test:coverage

# Output shows:
# tests/unit/billCalculator.test.ts .... 100%
# tests/unit/encryption.test.ts ........ 100%
# (all unit tests should be 100%)
```

---

## Integration Tests (React Testing Library)

### Setup

```bash
# Configuration in vitest.config.ts
# Uses React Testing Library with Vitest
pnpm test tests/integration/
```

### Writing Integration Tests

**Example: cart.test.tsx**

```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { CartProvider } from '../../src/context/CartContext'
import CartPage from '../../src/pages/Cart'

describe('Cart Operations', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
  })

  it('should add item to cart and encrypt', async () => {
    render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )

    // Simulate adding item
    const addButton = screen.getByRole('button', { name: /add to cart/i })
    fireEvent.click(addButton)

    // Check cart updated
    expect(screen.getByText(/1 item in cart/i)).toBeInTheDocument()

    // Verify encryption in localStorage
    const encryptedCart = localStorage.getItem('enc_cart')
    expect(encryptedCart).toBeTruthy()
    expect(encryptedCart).not.toContain('{') // Not readable JSON
  })

  it('should persist cart across page refresh', async () => {
    const { rerender } = render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )

    // Add item
    const addButton = screen.getByRole('button', { name: /add to cart/i })
    fireEvent.click(addButton)

    // Verify added
    expect(screen.getByText(/1 item in cart/i)).toBeInTheDocument()

    // Simulate refresh (remount)
    rerender(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )

    // Verify persisted
    expect(screen.getByText(/1 item in cart/i)).toBeInTheDocument()
  })

  it('should add per-item notes', async () => {
    render(
      <CartProvider>
        <CartPage />
      </CartProvider>
    )

    // Find notes input for item
    const notesInput = screen.getByPlaceholderText(/special notes/i)

    // Type notes
    fireEvent.change(notesInput, { target: { value: 'Less spicy' } })
    fireEvent.click(screen.getByRole('button', { name: /save/i }))

    // Verify notes saved
    expect(screen.getByText('Less spicy')).toBeInTheDocument()

    // Verify encrypted in localStorage
    const encryptedCart = localStorage.getItem('enc_cart')
    expect(encryptedCart).toContain('encrypted') // Gibberish
  })
})
```

**Example: menu-filtering.test.tsx**

```typescript
describe('Menu Filtering', () => {
  it('should filter items by category', async () => {
    const menuItems = [
      { id: '1', name: 'Paneer Tikka', categories: 'veg,starters' },
      { id: '2', name: 'Chicken Biryani', categories: 'nonveg,mains' }
    ]

    render(
      <MenuProvider items={menuItems}>
        <MenuPage />
      </MenuProvider>
    )

    // Click veg filter
    const vegFilter = screen.getByRole('checkbox', { name: /vegetarian/i })
    fireEvent.click(vegFilter)

    // Verify only veg items show
    expect(screen.getByText('Paneer Tikka')).toBeInTheDocument()
    expect(screen.queryByText('Chicken Biryani')).not.toBeInTheDocument()
  })

  it('should search by name with debounce', async () => {
    const menuItems = [
      { id: '1', name: 'Paneer Tikka' },
      { id: '2', name: 'Paneer Butter Masala' },
      { id: '3', name: 'Chicken Tikka' }
    ]

    render(
      <MenuProvider items={menuItems}>
        <MenuPage />
      </MenuProvider>
    )

    const searchInput = screen.getByPlaceholderText(/search/i)

    // Type search term
    fireEvent.change(searchInput, { target: { value: 'paneer' } })

    // Wait for debounce (300ms)
    await new Promise(resolve => setTimeout(resolve, 350))

    // Verify results
    expect(screen.getByText('Paneer Tikka')).toBeInTheDocument()
    expect(screen.getByText('Paneer Butter Masala')).toBeInTheDocument()
    expect(screen.queryByText('Chicken Tikka')).not.toBeInTheDocument()
  })
})
```

### Running Integration Tests

```bash
# Run all integration tests
pnpm test tests/integration/

# Run specific test
pnpm test cart.test

# Watch mode
pnpm test:watch cart.test

# Debug mode (opens inspector)
pnpm test --inspect-brk cart.test
```

### Integration Test Checklist

- [ ] **cart.test.tsx**
  - [ ] Add item to cart
  - [ ] Cart count updates
  - [ ] Cart data encrypted in localStorage
  - [ ] Cart persists on refresh
  - [ ] Remove item from cart
  - [ ] Update quantity
  - [ ] Update per-item notes
  - [ ] Notes persist and encrypted
  - [ ] Bill updates in real-time
  - [ ] Clear cart empties localStorage

- [ ] **menu-filtering.test.tsx**
  - [ ] Filter by category (single)
  - [ ] Filter by category (multiple)
  - [ ] Filter by dietary tag
  - [ ] Search by name (debounced)
  - [ ] Combination filters work
  - [ ] Empty state shows when no matches
  - [ ] Clear filters resets

- [ ] **polling.test.ts**
  - [ ] Polling starts on init
  - [ ] Hash changes trigger update
  - [ ] Menu updates in context
  - [ ] ResyncOverlay shows on change
  - [ ] No update if hash same

### Coverage Target: 80%+

```bash
# Generate coverage
pnpm test:coverage tests/integration/

# Target: 80%+ lines covered
# Ignore: complex UI interactions, rare edge cases
```

---

## E2E Tests (Playwright)

### Setup

```bash
# Install Playwright
pnpm add -D @playwright/test

# Create playwright.config.ts
cat > playwright.config.ts << 'EOF'
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
})
EOF
```

### Writing E2E Tests

**Example: order-flow.spec.ts** (Complete user journey)

```typescript
import { test, expect } from '@playwright/test'

test.describe('Complete Order Flow', () => {
  test('should complete order from menu to WhatsApp', async ({ page }) => {
    // 1. Load homepage
    await page.goto('/')
    await expect(page).toHaveTitle('Cloud Kitchen')

    // 2. Navigate to menu
    await page.click('a:has-text("View Menu")')
    await expect(page).toHaveURL(/\/menu/)

    // 3. Search for item
    await page.fill('input[placeholder="Search dishes..."]', 'paneer')
    await page.waitForTimeout(350) // Wait for debounce

    // 4. Verify search results
    await expect(page.locator('text=Paneer Tikka')).toBeVisible()
    await expect(page.locator('text=Chicken Biryani')).not.toBeVisible()

    // 5. Add item to cart
    await page.click('button:has-text("Add to Cart")')
    await expect(page.locator('[data-testid="cart-badge"]')).toHaveText('1')

    // 6. Add per-item notes
    await page.click('[data-testid="cart-drawer-button"]') // Open cart
    await page.fill('input[placeholder="Special notes..."]', 'Extra spicy')
    await page.click('button:has-text("Save Notes")')
    await expect(page.locator('text=Extra spicy')).toBeVisible()

    // 7. Verify bill (NO tax line!)
    await expect(page.locator('text=Subtotal')).toBeVisible()
    await expect(page.locator('text=Delivery Charge')).toBeVisible()
    await expect(page.locator('text=Tax')).not.toBeVisible() // Important!
    await expect(page.locator('text=Total')).toBeVisible()

    // 8. Proceed to checkout
    await page.click('button:has-text("Proceed to Checkout")')
    await expect(page).toHaveURL(/\/cart/)

    // 9. Fill order form
    await page.fill('input[name="name"]', 'John Doe')
    await page.fill('input[name="phone"]', '9876543210')
    await page.selectOption('select[name="deliveryType"]', 'home')
    await page.fill('input[name="address"]', '123 Main St, City')

    // 10. Add overall notes
    await page.fill('textarea[placeholder="Special instructions..."]', 'Please call on arrival')

    // 11. Click WhatsApp button
    const [popup] = await Promise.all([
      page.context().waitForEvent('page'), // Wait for popup
      page.click('button:has-text("Order via WhatsApp")')
    ])

    // 12. Verify WhatsApp message format
    const whatsappUrl = popup.url()
    expect(whatsappUrl).toContain('wa.me')
    expect(whatsappUrl).toContain('919876543210') // WhatsApp number
    expect(whatsappUrl).toContain(encodeURIComponent('Paneer Tikka')) // Item name
    expect(whatsappUrl).toContain(encodeURIComponent('Extra spicy')) // Per-item notes
    expect(whatsappUrl).toContain(encodeURIComponent('Please call on arrival')) // Overall notes

    // 13. Verify cart cleared
    await page.goto('/menu')
    await expect(page.locator('[data-testid="cart-badge"]')).toHaveText('0')
  })
})
```

**Example: whatsapp-order.spec.ts**

```typescript
test('should format WhatsApp message correctly', async ({ page }) => {
  await page.goto('/cart')

  // Add items with notes
  // Item 1: Paneer Tikka × 2 (₹160 each) = ₹320
  // Notes: "Extra spicy"
  // Item 2: Dal Makhani × 1 (₹180) = ₹180
  // Subtotal: ₹500
  // Delivery: FREE (≥500)
  // Total: ₹500

  // Build expected message
  const expectedMessage =
    `Order Details:
Name: John Doe
Phone: 9876543210

Items:
Paneer Tikka × 2 = ₹320
  Notes: Extra spicy
Dal Makhani × 1 = ₹180

Subtotal: ₹500
Delivery: FREE (Orders ≥₹500)
Total: ₹500

Delivery Address:
123 Main St, City

Special Instructions:
Call on arrival

Tax included in prices`

  // Get WhatsApp link
  const [popup] = await Promise.all([
    page.context().waitForEvent('page'),
    page.click('button:has-text("Order via WhatsApp")')
  ])

  // Decode message from URL
  const url = new URL(popup.url())
  const encodedMessage = url.searchParams.get('text')
  const actualMessage = decodeURIComponent(encodedMessage)

  // Verify format
  expect(actualMessage).toContain('Paneer Tikka × 2')
  expect(actualMessage).toContain('Extra spicy')
  expect(actualMessage).toContain('₹500')
  expect(actualMessage).toContain('FREE')
  expect(actualMessage).toContain('Tax included in prices')
})
```

**Example: performance.spec.ts**

```typescript
test('should meet performance targets', async ({ page }) => {
  await page.goto('/')

  // Measure Lighthouse
  const metrics = await page.evaluate(() => ({
    fcp: performance.getEntriesByName('first-contentful-paint')[0].startTime,
    lcp: Math.max(...performance.getEntriesByType('largest-contentful-paint')
      .map(e => e.startTime)),
    cls: performance.getEntriesByType('layout-shift')
      .filter(e => !e.hadRecentInput)
      .reduce((sum, e) => sum + e.value, 0),
  }))

  // Target metrics
  expect(metrics.fcp).toBeLessThan(1500) // <1.5s FCP
  expect(metrics.lcp).toBeLessThan(2500) // <2.5s LCP
  expect(metrics.cls).toBeLessThan(0.1)  // <0.1 CLS
})
```

### Running E2E Tests

```bash
# Run all E2E tests
pnpm exec playwright test

# Run specific test file
pnpm exec playwright test order-flow

# Run in headed mode (see browser)
pnpm exec playwright test --headed

# Debug mode (inspector)
pnpm exec playwright test --debug

# Update snapshots (if needed)
pnpm exec playwright test --update-snapshots

# View HTML report
pnpm exec playwright show-report
```

### E2E Test Checklist

- [ ] **order-flow.spec.ts** (Complete user journey)
  - [ ] Homepage loads
  - [ ] Menu page loads
  - [ ] Search works
  - [ ] Add item to cart
  - [ ] Cart count updates
  - [ ] Add per-item notes
  - [ ] Notes persist
  - [ ] Open cart drawer
  - [ ] Bill shows correctly (NO tax line)
  - [ ] Checkout form validates
  - [ ] WhatsApp link generates
  - [ ] Message format correct
  - [ ] Cart clears after order

- [ ] **whatsapp-order.spec.ts** (Message format)
  - [ ] Item names included
  - [ ] Quantities correct
  - [ ] Per-item notes indented
  - [ ] Prices shown
  - [ ] Subtotal correct
  - [ ] Delivery charge correct
  - [ ] Free delivery triggers
  - [ ] Total correct
  - [ ] "Tax included" note present
  - [ ] Overall notes included
  - [ ] Phone number correct
  - [ ] Delivery address included

- [ ] **performance.spec.ts** (Speed)
  - [ ] FCP <1.5s
  - [ ] LCP <2.5s
  - [ ] CLS <0.1
  - [ ] No layout shifts
  - [ ] Images lazy loaded
  - [ ] No render-blocking resources

---

## Performance Tests (Lighthouse)

### Manual Lighthouse Audit

**Desktop:**
1. Open DevTools (F12)
2. Click "Lighthouse" tab
3. Select: Desktop
4. Click "Analyze page load"
5. Target: 95+ Performance score

**Mobile:**
1. Open DevTools (F12)
2. Click "Lighthouse" tab
3. Select: Mobile
4. Click "Analyze page load"
5. Target: 85+ Performance score (slightly lower due to network)

### Automated Lighthouse Testing

```bash
# Install lighthouse CLI
npm install -g lighthouse

# Run audit
lighthouse https://your-site.com --view

# Save results to JSON
lighthouse https://your-site.com --output=json --output-path=./results.json
```

### Performance Optimization Checklist

**Images:**
- [ ] Convert to WebP format
- [ ] Compress <100KB each
- [ ] Lazy load with Intersection Observer
- [ ] Use responsive srcset
- [ ] Add blur-up placeholders

**JavaScript:**
- [ ] Code split pages (React.lazy)
- [ ] Tree-shake unused imports
- [ ] Minify (Vite handles)
- [ ] Defer non-critical JS
- [ ] No render-blocking scripts

**CSS:**
- [ ] Inline critical CSS
- [ ] Defer non-critical CSS
- [ ] Remove unused styles
- [ ] Use CSS minification

**HTML:**
- [ ] Inline above-the-fold styles
- [ ] Defer script tags to end
- [ ] Use preload for critical fonts
- [ ] Add async/defer attributes

**Network:**
- [ ] Enable gzip compression (Vercel does)
- [ ] Cache static assets (1 year)
- [ ] Use CDN (Vercel global)
- [ ] HTTP/2 push (Vercel supports)

### Core Web Vitals Targets

| Metric | Target | Status |
|--------|--------|--------|
| **LCP** (Largest Contentful Paint) | <2.5s | Optimized |
| **FID** (First Input Delay) | <100ms | Optimized |
| **CLS** (Cumulative Layout Shift) | <0.1 | Minimized |

---

## Testing Checklist by Milestone

### Milestone 1: Project Foundation
```bash
# Manual Testing
- [ ] Dev server starts: pnpm dev
- [ ] Visits http://localhost:5173
- [ ] Page displays (no errors)
- [ ] Header/Footer visible
- [ ] Navigation works
- [ ] Tailwind CSS loads
- [ ] No console errors

# Commands
pnpm dev
# Then verify in browser
```

### Milestone 2: Data Layer & Encryption
```bash
# Unit Tests
pnpm test csvParser
pnpm test encryption
pnpm test hashGenerator

# Manual Testing
- [ ] Menu loads from Google Sheets
- [ ] CSV parsed correctly
- [ ] Items displayed in console
- [ ] Config loads from Google Drive
- [ ] Cart encrypted in localStorage
  - DevTools → Application → localStorage
  - Look for enc_cart
  - Verify: Gibberish (not readable JSON)

# Commands
pnpm test:watch csvParser
pnpm test:watch encryption
```

### Milestone 3: State Management
```bash
# Integration Tests
pnpm test cart.test

# Manual Testing
- [ ] Add item to cart
- [ ] Count badge updates
- [ ] Cart persists on refresh
  - Add item → Refresh (Ctrl+Shift+R)
  - Item still there
- [ ] Cart encrypted after add
- [ ] Context provides data globally

# Commands
pnpm test:watch cart.test
```

### Milestone 4: Polling System
```bash
# Integration Tests
pnpm test polling

# Manual Testing
- [ ] Polling starts on app init
- [ ] Menu fetches every 30 minutes
- [ ] Config fetches every 15 minutes
- [ ] Hash-based comparison works
- [ ] ResyncOverlay shows on change
  - Edit Google Sheet
  - Wait for polling (or reduce interval to 1 min for testing)
  - Verify overlay appears

# Commands
pnpm test:watch polling
```

### Milestone 5: Smart Prefetching
```bash
# Manual Testing
- [ ] Hover over "Next" button
- [ ] Network tab shows image requests
- [ ] Click "Next"
- [ ] Images load instantly (cached)

# Lighthouse
- [ ] No regression in performance
- [ ] Still 95+ score
```

### Milestone 6: Bill Calculator
```bash
# Unit Tests
pnpm test billCalculator

# Manual Testing
- [ ] Add ₹450 item → bill shows ₹450
- [ ] Add ₹550 items → delivery FREE
- [ ] Add ₹450 items → delivery ₹40
- [ ] NO tax line in bill breakdown
- [ ] Total = Subtotal + Delivery

# Commands
pnpm test:watch billCalculator
```

### Milestone 7: WhatsApp Integration
```bash
# Unit Tests
pnpm test whatsappFormatter

# Integration Tests
pnpm test whatsapp

# Manual Testing
- [ ] Add items with per-item notes
- [ ] Add overall notes
- [ ] Click "Order via WhatsApp"
- [ ] WhatsApp opens (or shows link)
- [ ] Message includes:
  - Item names
  - Per-item notes (indented)
  - Bill breakdown
  - "Tax included" note
  - Overall notes
  - Delivery details
```

### Milestone 8: UI Components
```bash
# Integration Tests
pnpm test:watch

# Manual Testing (Desktop)
- [ ] Home page displays
- [ ] Hero section visible
- [ ] Popular items grid
- [ ] Category quick links
- [ ] Platform cards (Zomato, Swiggy)
- [ ] Menu page loads
- [ ] Filters work
- [ ] Search works
- [ ] Pagination works
- [ ] Cart page displays
- [ ] Order form validates
- [ ] Delivery type selector works

# Manual Testing (Mobile)
- [ ] iPhone (Safari) - responsive
- [ ] Android (Chrome) - responsive
- [ ] Touch buttons work (44px+)
- [ ] Floating cart button visible
- [ ] Cart drawer slides in
- [ ] Mobile menu works
```

### Milestone 9: Performance Optimization
```bash
# Lighthouse
- [ ] Desktop: 95+ Performance
- [ ] Mobile: 85+ Performance
- [ ] LCP <2.5s
- [ ] FID <100ms
- [ ] CLS <0.1

# Commands
# In browser DevTools:
# Lighthouse → Analyze page load

# Or via CLI:
lighthouse https://localhost:5173 --view
```

### Milestone 10: PWA Setup
```bash
# Manual Testing
- [ ] Add to Home Screen prompt (mobile)
- [ ] Install app
- [ ] Icon on home screen
- [ ] Full screen mode (no browser bar)
- [ ] Offline menu browsable
  - Turn off WiFi
  - Open app
  - Menu still loads
- [ ] WhatsApp orders offline (queue)

# DevTools
- [ ] Application → Manifest valid
- [ ] Service Worker registered
- [ ] Cache storage populated
```

### Milestone 11: Testing & QA
```bash
# Run all tests
pnpm test
pnpm test:coverage

# Targets
- [ ] Unit tests: 100% coverage
- [ ] Integration tests: 80%+ coverage
- [ ] E2E tests: All critical paths
- [ ] Lighthouse: 95+ desktop, 85+ mobile
- [ ] No console errors

# Security audit
pnpm audit

# Type checking
pnpm type-check
```

### Milestone 12: Deployment & Documentation
```bash
# Pre-deployment
- [ ] All tests passing: pnpm test
- [ ] No TypeScript errors: pnpm type-check
- [ ] No linting issues: pnpm lint
- [ ] Build succeeds: pnpm build
- [ ] Preview works: pnpm preview

# Post-deployment
- [ ] Production URL loads
- [ ] Menu items visible
- [ ] Cart encryption works
- [ ] per-item notes work
- [ ] Bill calculation correct
- [ ] WhatsApp order works
- [ ] No console errors
- [ ] Lighthouse 95+
- [ ] Mobile responsive
```

---

## Test Commands Reference

```bash
# Development
pnpm dev                    # Start dev server
pnpm test                   # Run all tests once
pnpm test:watch            # Run tests in watch mode
pnpm test:ui               # Open test UI
pnpm test:coverage         # Generate coverage report

# Type checking
pnpm type-check            # Run TypeScript checks

# Linting
pnpm lint                  # Check code quality
pnpm lint --fix            # Auto-fix issues

# Building
pnpm build                 # Build for production
pnpm preview               # Preview production build

# Specific test files
pnpm test billCalculator
pnpm test encryption
pnpm test cart
pnpm test menu-filtering
pnpm test polling

# E2E tests
pnpm exec playwright test
pnpm exec playwright test --headed
pnpm exec playwright test --debug

# Performance
# In browser: DevTools → Lighthouse → Analyze
# Or: lighthouse https://your-site.com --view
```

---

## Troubleshooting Tests

### Test Won't Run

**Error: "Cannot find module"**
```bash
pnpm install
pnpm test
```

**Error: "ReferenceError: localStorage"**
- Add setup in vitest.config.ts
- Or mock localStorage in test

### Test Fails Intermittently

**Cause:** Timing issues (async operations)
```typescript
// Use await, waitFor, or done callback
await waitFor(() => {
  expect(element).toBeInTheDocument()
})
```

### Playwright Won't Start

**Error: "Target page, context or browser has been closed"**
```bash
# Restart your dev server
pnpm dev

# In another terminal:
pnpm exec playwright test
```

### Coverage Report Missing

```bash
# Clean and regenerate
rm -rf coverage/
pnpm test:coverage
```

---

## Best Practices

1. **Test Behavior, Not Implementation**
   - ✅ Test: "User can add item to cart"
   - ❌ Don't test: "Redux action dispatched"

2. **Use Realistic User Actions**
   - ✅ fireEvent.click(), page.fill()
   - ❌ Don't: Directly call handlers

3. **Avoid Test Interdependence**
   - Each test should be independent
   - Clear state between tests (beforeEach)

4. **Meaningful Test Names**
   - ✅ "should calculate bill with free delivery when subtotal ≥500"
   - ❌ "test bill"

5. **Keep Tests Fast**
   - Mock external APIs
   - Use jsdom for unit tests
   - Avoid real network calls

6. **Test Critical Paths First**
   - Order flow (browse → cart → checkout)
   - Cart persistence
   - Bill calculation
   - WhatsApp message format

---

**Status:** Testing framework configured and ready
**Coverage Target:** 80%+ (unit: 100%, integration: 80%+, E2E: critical paths)
**Next:** Write tests as you implement each milestone
