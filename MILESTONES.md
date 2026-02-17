# Cloud Kitchen Website - Implementation Milestones

**Total Milestones**: 12
**Estimated Timeline**: 16 days (MVP)
**Budget**: ₹0 (100% free)

---

## MILESTONE 1: Project Foundation

**Days**: 1-2
**Status**: Pending

### Goal Statement
Set up development environment, project structure, and core tooling to establish a solid foundation for the React application.

### Tasks
- [ ] Initialize Vite + React + TypeScript project
- [ ] Configure Tailwind CSS with custom theme
- [ ] Set up pnpm for dependency management
- [ ] Configure ESLint + Prettier for code quality
- [ ] Set up folder structure as per architecture
- [ ] Configure Git + GitHub repository
- [ ] Set up Vercel project (link to GitHub)
- [ ] Create `.env` files (development + production)
- [ ] Install core dependencies:
  - [ ] `react`, `react-dom`, `react-router-dom`
  - [ ] `@headlessui/react`, `lucide-react`
  - [ ] `zustand` (state management)
  - [ ] `papaparse` (CSV parsing)
- [ ] Create basic Layout component (Header + Footer)
- [ ] Set up React Router with placeholder pages

### Deliverables
- ✅ Running development server (`pnpm dev`)
- ✅ Basic navigation structure
- ✅ Tailwind CSS working
- ✅ Git repo connected to GitHub

### Testing Requirements
- Manual: Visit `localhost:5173`, see header/footer
- Check: Tailwind classes render correctly

### Dependencies
- None (this is the first milestone)

---

## MILESTONE 2: Data Layer & Encryption

**Days**: 3-4
**Status**: Pending

### Goal Statement
Implement data fetching from Google Sheets/Drive, establish hash-based caching, and build encryption system for secure localStorage management.

### Tasks

#### Google Sheets Integration
- [ ] Create template spreadsheet with sample menu items
- [ ] Set up public sharing, get CSV export URL
- [ ] Build `csvParser.ts` to parse CSV → MenuItem[]
- [ ] Handle comma-separated categories/tags
- [ ] Build `menuService.ts` to fetch and parse

#### Google Drive Config
- [ ] Create `config.template.json` with all settings
- [ ] Upload to Google Drive, get public URL
- [ ] Build `configService.ts` to fetch config

#### Encryption System
- [ ] Implement `encryption.ts` using Web Crypto API
- [ ] Derive AES-GCM key from app secret (PBKDF2)
- [ ] Build encrypt/decrypt methods
- [ ] Create `storageService.ts` wrapper for localStorage

#### Hash-Based Caching
- [ ] Implement `hashGenerator.ts` (SHA-256)
- [ ] Build `cacheService.ts` for hash comparison
- [ ] Store hashes in localStorage (unencrypted)

#### TypeScript Types
- [ ] Define MenuItem, Category, DietaryTag types
- [ ] Define AppConfig interface
- [ ] Define CartItem (with specialNotes field)

### Deliverables
- ✅ Menu data fetched from Google Sheets
- ✅ Config fetched from Google Drive
- ✅ Encrypted localStorage working
- ✅ Hash-based cache working

### Testing Requirements

**Unit Tests**
- [ ] `csvParser.test.ts` - parse sample CSV correctly
- [ ] `encryption.test.ts` - encrypt/decrypt round-trip
- [ ] `hashGenerator.test.ts` - generate consistent hashes

**Manual Testing**
- [ ] Open DevTools → Application → localStorage
- [ ] Verify cart data is encrypted (gibberish)
- [ ] Verify menu hash stored correctly

### Dependencies
- Requires: MILESTONE 1 (Project Foundation)

---

## MILESTONE 3: State Management & Context

**Days**: 5
**Status**: Pending

### Goal Statement
Implement React Context API for global state management, enabling data sharing across all components with proper persistence and encryption.

### Tasks

#### MenuContext
- [ ] Fetch menu on app init
- [ ] Store in sessionStorage (decrypted)
- [ ] Provide filtering/searching methods
- [ ] Implement category/tag filtering helpers

#### ConfigContext
- [ ] Fetch config on app init
- [ ] Store in sessionStorage
- [ ] Provide config to all components

#### CartContext
- [ ] Add/remove/update cart items
- [ ] Add per-item special notes field
- [ ] Auto-encrypt on every change
- [ ] Persist to encrypted localStorage
- [ ] Restore cart on page load

#### AppContext
- [ ] Combine all contexts
- [ ] Handle loading states
- [ ] Handle error states

### Deliverables
- ✅ Global state accessible from any component
- ✅ Cart persists across page refreshes (encrypted)
- ✅ Menu data available globally

### Testing Requirements

**Integration Tests**
- [ ] `cart.test.tsx` - add item → verify encrypted in localStorage
- [ ] `menu-filtering.test.tsx` - filter by category → correct items

**Manual Testing**
- [ ] Add item to cart → refresh page → cart persists
- [ ] Verify cart data encrypted in localStorage

### Dependencies
- Requires: MILESTONE 2 (Data Layer & Encryption)

---

## MILESTONE 4: Polling System

**Days**: 6
**Status**: Pending

### Goal Statement
Implement background polling for automatic menu and config updates using hash-based comparison to detect changes.

### Tasks

#### pollingService.ts
- [ ] Set up interval timers (menu: 30min, config: 15min)
- [ ] Fetch data silently in background
- [ ] Calculate new hash, compare with stored
- [ ] Only update if hash changed
- [ ] Emit events on data change

#### usePolling Hook
- [ ] Start polling on app mount
- [ ] Clean up timers on unmount
- [ ] Handle errors gracefully

#### Resync UX
- [ ] Build `ResyncOverlay.tsx` component
- [ ] Show overlay when menu data changes
- [ ] Display "Menu updating..." message
- [ ] Hide after 2 seconds with success message

### Deliverables
- ✅ Background polling working
- ✅ Menu updates automatically when changed
- ✅ User sees resync notification

### Testing Requirements

**Integration Tests**
- [ ] `polling.test.ts` - simulate hash change → verify update

**Manual Testing**
- [ ] Edit Google Sheet (change price)
- [ ] Wait 30 minutes (or reduce interval for testing)
- [ ] Verify overlay appears and menu updates

### Dependencies
- Requires: MILESTONE 3 (State Management & Context)

---

## MILESTONE 5: Smart Prefetching

**Days**: 7
**Status**: Pending

### Goal Statement
Implement intelligent image prefetching triggered on hover to eliminate perceived lag during navigation and filtering.

### Tasks

#### imagePreloader.ts
- [ ] Preload images by creating Image() objects
- [ ] Track preloaded images (avoid duplicates)
- [ ] Handle preload errors gracefully

#### prefetchService.ts
- [ ] Prefetch next page images
- [ ] Prefetch filtered items' images
- [ ] Debounce prefetch calls (avoid spam)

#### useHoverPrefetch Hook
- [ ] Trigger prefetch on hover (onMouseEnter)
- [ ] Cancel if user leaves before timeout

#### Pagination Component
- [ ] Add hover handler to "Next" button
- [ ] Prefetch next 10 items' images

#### MenuFilters Component
- [ ] Add hover handler to "Apply" button
- [ ] Calculate filtered items
- [ ] Prefetch first 10 filtered items' images

### Deliverables
- ✅ Images preload on hover
- ✅ Zero perceived lag when clicking buttons

### Testing Requirements

**Manual Testing**
- [ ] Hover over "Next" button → open Network tab → see image requests
- [ ] Click "Next" → images already cached (instant load)

**Performance Testing**
- [ ] Lighthouse test → verify no performance regression

### Dependencies
- Requires: MILESTONE 3 (State Management & Context)

---

## MILESTONE 6: Bill Calculator (Simplified)

**Days**: 8
**Status**: Pending

### Goal Statement
Build billing calculation logic with simplified approach where tax is already included in menu item prices (no separate tax line).

### Tasks

#### billCalculator.ts
- [ ] Calculate subtotal (sum of price × quantity)
- [ ] Determine delivery charge based on type
- [ ] Apply free delivery threshold
- [ ] Return breakdown object
- [ ] **NO TAX CALCULATION** (prices already include it)

#### BillBreakdown Component
- [ ] Display subtotal
- [ ] Display delivery charge (or "FREE!")
- [ ] Display total
- [ ] Show "Tax included in prices" note

#### Config Integration
- [ ] Read delivery charges from config
- [ ] Support home/train delivery types
- [ ] Read free delivery thresholds

### Deliverables
- ✅ Accurate bill calculation
- ✅ Free delivery applied correctly
- ✅ No separate tax line (simplified)

### Testing Requirements

**Unit Tests**
- [ ] `billCalculator.test.ts`:
  - Cart ₹450 → delivery ₹40 → total ₹490
  - Cart ₹550 → delivery FREE → total ₹550
  - Train delivery vs home delivery charges

**Manual Testing**
- [ ] Add items to cart
- [ ] See real-time total update
- [ ] Verify delivery charge logic

### Dependencies
- Requires: MILESTONE 3 (State Management & Context)

---

## MILESTONE 7: WhatsApp Integration (with Notes)

**Days**: 9
**Status**: Pending

### Goal Statement
Implement WhatsApp order generation with support for per-item special notes and overall order instructions.

### Tasks

#### CartItem Component
- [ ] Add "Special notes" input field
- [ ] Save notes in cart item object
- [ ] Encrypt notes in localStorage

#### SpecialInstructions Component
- [ ] Add textarea for overall order notes
- [ ] Save in order state

#### whatsappFormatter.ts
- [ ] Format cart items with per-item notes
- [ ] Include overall order notes at bottom
- [ ] Format bill breakdown (tax note)
- [ ] Format delivery details (home/train)
- [ ] Encode for WhatsApp URL

#### WhatsAppButton Component
- [ ] Validate order form fields
- [ ] Generate formatted message
- [ ] Open `wa.me` link with message
- [ ] Track order in localStorage (history)

### Deliverables
- ✅ Per-item notes working
- ✅ Overall order notes working
- ✅ WhatsApp opens with formatted order

### Testing Requirements

**Unit Tests**
- [ ] `whatsappFormatter.test.ts` - verify message format

**Manual Testing**
- [ ] Add items with special notes
- [ ] Add overall instructions
- [ ] Click "Order via WhatsApp"
- [ ] Verify WhatsApp opens with correct message

### Dependencies
- Requires: MILESTONE 6 (Bill Calculator)

---

## MILESTONE 8: UI Components & Pages

**Days**: 10-11
**Status**: Pending

### Goal Statement
Build all user-facing components and pages for complete user flow from menu browsing to order checkout.

### Tasks

#### Home Page
- [ ] Hero section with CTA
- [ ] Popular items grid (popular=TRUE)
- [ ] Category quick links
- [ ] Platform cards (Zomato/Swiggy/Rail Restro)

#### Menu Page
- [ ] Category filters (veg/nonveg/vegan/etc)
- [ ] Dietary tag filters (jain/spicy/etc)
- [ ] Search bar (debounced)
- [ ] Menu grid (10 items per page)
- [ ] Pagination with prefetch
- [ ] Empty state (no items found)

#### MenuCard Component
- [ ] Image (lazy loaded, fallback)
- [ ] Name, description, price
- [ ] Category/tag badges
- [ ] "Add to Cart" button

#### Cart Page
- [ ] Cart items list
- [ ] Per-item notes input
- [ ] +/- quantity buttons
- [ ] Remove item button
- [ ] Bill breakdown
- [ ] Order form (customer details)
- [ ] Delivery type selector
- [ ] Special instructions
- [ ] Platform buttons OR WhatsApp button

#### Mobile Optimizations
- [ ] Floating cart button
- [ ] Cart drawer (slide-in)
- [ ] Mobile navigation
- [ ] Touch-friendly buttons

### Deliverables
- ✅ Complete user flow working
- ✅ Responsive on mobile/desktop
- ✅ All placeholder UI functional

### Testing Requirements

**E2E Tests**
- [ ] `order-flow.spec.ts` - full order flow (browse → cart → order)

**Manual Testing**
- [ ] Test on mobile (Chrome DevTools)
- [ ] Test on desktop
- [ ] Verify all interactions work

### Dependencies
- Requires: MILESTONE 7 (WhatsApp Integration)

---

## MILESTONE 9: Performance Optimization

**Days**: 12
**Status**: Pending

### Goal Statement
Optimize application for production-grade performance targeting Lighthouse 95+ score and sub-second page navigation.

### Tasks

#### Image Optimization
- [ ] Convert all images to WebP format
- [ ] Compress images (<100KB each)
- [ ] Implement lazy loading (Intersection Observer)
- [ ] Add blur-up placeholders
- [ ] Use `srcset` for responsive images

#### Code Splitting
- [ ] Lazy load pages with `React.lazy()`
- [ ] Lazy load heavy components (cart drawer)
- [ ] Analyze bundle size (vite-bundle-visualizer)
- [ ] Remove unused dependencies

#### Caching Strategy
- [ ] Configure Vite build for long-term caching
- [ ] Set up Service Worker (Vite PWA plugin)
- [ ] Implement stale-while-revalidate for images

#### Performance Audit
- [ ] Run Lighthouse (target: 95+ performance)
- [ ] Fix any issues (render-blocking resources, etc.)
- [ ] Test on slow 3G network
- [ ] Measure Core Web Vitals

### Deliverables
- ✅ Lighthouse score 95+ (Performance)
- ✅ <2s initial load on 3G
- ✅ <500ms page navigation

### Testing Requirements

**Performance Tests**
- [ ] `performance.spec.ts` - automated Lighthouse tests

**Manual Testing**
- [ ] Chrome DevTools → Lighthouse → Run audit
- [ ] Network tab → Throttle to "Slow 3G"
- [ ] Verify fast load times

### Dependencies
- Requires: MILESTONE 8 (UI Components & Pages)

---

## MILESTONE 10: PWA Setup (Optional but Recommended)

**Days**: 13
**Status**: Pending

### Goal Statement
Make application installable and functional offline with service worker integration and progressive web app capabilities.

### Tasks

#### PWA Configuration
- [ ] Install `vite-plugin-pwa`
- [ ] Create `manifest.json` (app name, icons, colors)
- [ ] Generate PWA icons (192x192, 512x512)
- [ ] Configure Service Worker strategy

#### Offline Support
- [ ] Cache menu data in Service Worker
- [ ] Show "Offline" page when no network
- [ ] Allow browsing menu offline
- [ ] Queue WhatsApp orders for retry

#### Install Prompt
- [ ] Show "Add to Home Screen" prompt
- [ ] Design custom install UI
- [ ] Track installation events

### Deliverables
- ✅ App installable on mobile
- ✅ Menu browsable offline
- ✅ PWA Lighthouse score 100

### Testing Requirements

**Manual Testing**
- [ ] Open on mobile → see install prompt
- [ ] Install app → verify it works
- [ ] Turn off WiFi → verify offline page
- [ ] Browse menu offline

### Dependencies
- Requires: MILESTONE 9 (Performance Optimization)

---

## MILESTONE 11: Testing & QA

**Days**: 14-15
**Status**: Pending

### Goal Statement
Conduct comprehensive testing across unit, integration, E2E, and manual test cases to ensure production-ready quality.

### Tasks

#### Unit Tests (Vitest)
- [ ] Test all utility functions (bill calc, encryption, CSV parsing)
- [ ] Test hooks (useCart, useMenu, usePolling)
- [ ] Achieve 80%+ code coverage

#### Integration Tests (React Testing Library)
- [ ] Test cart operations (add, remove, update)
- [ ] Test menu filtering (categories, tags, search)
- [ ] Test encryption/decryption in storage

#### E2E Tests (Playwright)
- [ ] Complete order flow (browse → cart → WhatsApp)
- [ ] Platform redirect flow
- [ ] Mobile responsive flow
- [ ] Polling and resync flow

#### Manual Testing
- [ ] Test on real devices (Android, iOS)
- [ ] Test in different browsers (Chrome, Safari, Firefox)
- [ ] Test with screen readers (accessibility)
- [ ] Stress test (100+ menu items)

#### Security Audit
- [ ] Verify localStorage encryption working
- [ ] Check for XSS vulnerabilities
- [ ] Verify CSP headers in Vercel config
- [ ] Test with malicious inputs (SQL injection, etc.)

### Deliverables
- ✅ All tests passing
- ✅ 80%+ code coverage
- ✅ No critical bugs

### Testing Checklist
- [ ] Cart persists across refresh (encrypted)
- [ ] Menu updates automatically (polling)
- [ ] Images preload on hover (prefetch)
- [ ] WhatsApp message formatted correctly
- [ ] Bill calculates correctly (no tax line)
- [ ] Delivery charges apply correctly
- [ ] Per-item notes work
- [ ] Overall order notes work
- [ ] Platform redirects work
- [ ] Works on mobile
- [ ] Works on desktop
- [ ] Works offline (PWA)
- [ ] Lighthouse 95+ performance
- [ ] No console errors

### Dependencies
- Requires: MILESTONE 10 (PWA Setup)

---

## MILESTONE 12: Deployment & Documentation

**Days**: 16
**Status**: Pending

### Goal Statement
Deploy application to production environment and create comprehensive documentation for users, owners, and future developers.

### Tasks

#### Production Deployment
- [ ] Set up production environment variables
- [ ] Configure Vercel project settings
- [ ] Set up custom domain (optional)
- [ ] Configure CSP headers in `vercel.json`
- [ ] Enable automatic deployments (push to main)

#### Google Sheets & Config Setup
- [ ] Create production Google Sheet with real menu
- [ ] Upload production `config.json` to Google Drive
- [ ] Update URLs in environment variables

#### Documentation
- [ ] Write comprehensive README.md
- [ ] Create SETUP_GUIDE.md (step-by-step)
- [ ] Document Google Sheets structure
- [ ] Document config.json options
- [ ] Create video tutorial (optional)

#### CI/CD Pipeline
- [ ] Set up GitHub Actions for tests
- [ ] Auto-deploy on merge to main
- [ ] Run Lighthouse on every deploy

#### Monitoring
- [ ] Set up error tracking (Sentry, optional)
- [ ] Set up analytics (Plausible, optional)
- [ ] Monitor performance (Vercel Analytics)

### Deliverables
- ✅ Live production website
- ✅ Complete documentation
- ✅ CI/CD pipeline working

### Final Checks
- [ ] Production URL works
- [ ] Menu loads from Google Sheets
- [ ] Config loads from Google Drive
- [ ] WhatsApp orders work
- [ ] Platform redirects work
- [ ] Mobile experience smooth
- [ ] Lighthouse score 95+
- [ ] No errors in console
- [ ] Documentation complete

### Dependencies
- Requires: MILESTONE 11 (Testing & QA)

---

## Milestone Summary Table

| # | Milestone | Days | Key Focus | Status |
|---|-----------|------|-----------|--------|
| 1 | Project Foundation | 1-2 | Setup & Tooling | Pending |
| 2 | Data Layer & Encryption | 3-4 | APIs & Security | Pending |
| 3 | State Management | 5 | Context & Persistence | Pending |
| 4 | Polling System | 6 | Auto-Updates | Pending |
| 5 | Smart Prefetching | 7 | Performance | Pending |
| 6 | Bill Calculator | 8 | Billing Logic | Pending |
| 7 | WhatsApp Integration | 9 | Order Management | Pending |
| 8 | UI Components | 10-11 | User Interface | Pending |
| 9 | Performance Optimization | 12 | Lighthouse 95+ | Pending |
| 10 | PWA Setup | 13 | Offline & Install | Pending |
| 11 | Testing & QA | 14-15 | Quality Assurance | Pending |
| 12 | Deployment & Docs | 16 | Production Launch | Pending |

---

## Developer Workflow

### How to Use This Document

1. **Start with Milestone 1** and work sequentially
2. **Check off tasks** as you complete them
3. **Run tests** after each task group
4. **Mark milestone complete** once all tasks and deliverables are done
5. **Move to next milestone** only when dependencies are met

### Progress Tracking

For each milestone:
- Start → Mark status as "In Progress"
- Complete all tasks with checkboxes
- Pass all testing requirements
- Verify all deliverables
- Mark status as "Completed"

### Quick Status Update Template

```
## Update for Milestone X: [Name]
- Tasks completed: X/Y
- Tests passing: [Yes/No]
- Blockers: [List any issues]
- Next steps: [What's coming next]
```

---

## Key Dependencies & Prerequisites

### External Requirements
- ✅ Google Account (for Sheets & Drive)
- ✅ GitHub Account (for code hosting)
- ✅ Vercel Account (for deployment)
- ✅ WhatsApp Business number (for order integration)

### Technology Stack
- **Frontend**: React 18 + Vite 5 + TypeScript 5.6
- **Styling**: Tailwind CSS 3.4 + HeadlessUI
- **State**: Zustand + React Context API
- **Testing**: Vitest + React Testing Library + Playwright
- **Hosting**: Vercel (free tier)

### Success Metrics
- ✅ Lighthouse score: 95+ (Performance)
- ✅ Initial load: <2s on 3G
- ✅ Page navigation: <500ms
- ✅ Code coverage: 80%+
- ✅ Zero critical bugs
- ✅ ₹0/month hosting cost

---

## Notes & Tips

- Each milestone is self-contained but depends on previous ones
- Always commit code after completing a milestone
- Keep testing comprehensive to catch bugs early
- Document assumptions and decisions as you go
- Don't skip testing steps - they catch issues before production

---

**Total Estimated Timeline**: 16 days
**Total Budget**: ₹0 (100% free services)
**Target Launch**: Production-ready MVP

Build with confidence. Refer back to this guide frequently!
