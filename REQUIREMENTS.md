# Cloud Kitchen Serverless Website - REQUIREMENTS SPECIFICATION

## Project Goal

Building a 100% frontend-only, production-grade cloud kitchen website that serves 50+ orders per day through intelligent hash-based polling, encrypted localStorage, dual ordering channels (platform redirects + WhatsApp with per-item notes), and railway-specific delivery tracking. The site will run on Vercel's free tier with zero monthly cost, achieve 95+ Lighthouse performance scores, load in under 2 seconds, and automatically sync menu changes every 30 minutes while maintaining complete security through client-side encryption.

---

## Critical Requirements (15 Numbered Items)

1. **Google Sheets Integration**: All menu items must be stored in a single Google Sheet with CSV export URL. No backend database needed.

2. **Comma-Separated Categories**: Item categories stored as comma-separated values per row (e.g., `veg,starters,bestseller`) with no spaces, parsed into arrays client-side.

3. **Comma-Separated Dietary Tags**: Dietary restrictions stored as comma-separated values per row (e.g., `jain,spicy,glutenFree`) parsed into arrays for filtering.

4. **Tax Included in Prices**: All prices in Google Sheets MUST be final prices with tax already included. No separate tax calculation or additional tax line on bills.

5. **Google Drive Config**: App configuration hosted on Google Drive as public JSON file (not in Git repo) containing pricing, delivery charges, platform URLs, and polling intervals.

6. **localStorage Encryption**: All cart data encrypted using Web Crypto API (AES-GCM-256) with PBKDF2 key derivation. Encrypted cart persists across page refreshes.

7. **Data Validation & XSS Prevention**: All user inputs sanitized to prevent XSS attacks. Form validation enforced on client-side.

8. **CSP Headers**: Content Security Policy headers configured in Vercel deployment to prevent injection attacks.

9. **Platform Redirects**: Three ordering platforms supported - Zomato, Swiggy, Rail Restro - each opening in new tab with restaurant links.

10. **WhatsApp Direct Orders**: Click-to-chat feature generating formatted WhatsApp message with cart items, per-item special notes, overall order notes, and bill breakdown (no tax line).

11. **Dual Delivery Types**: Support for both home delivery (with address) and train delivery (with train number, seat, coach) with separate delivery charges and free delivery thresholds.

12. **Hash-Based Polling**: Background polling system checking menu every 30 minutes and config every 15 minutes using SHA-256 hashes to detect changes before fetching new data.

13. **Smart Prefetching**: Hover-triggered image prefetching on "Next Page" button (preloads next 10 items' images) and filter buttons (preloads filtered items' images) to eliminate perceived lag.

14. **Pagination**: Menu items displayed 10 per page with configurable pagination controls and automatic image prefetch on navigation.

15. **Resync UX**: When menu data changes, display overlay notification ("Menu updating...") to user, hide after 2 seconds with success message, maintain cart state during update.

---

## User Context

**Business Type**: Cloud kitchen serving railway station areas
**Order Volume**: 50+ orders per day expected
**Customer Base**: Railway passengers needing quick food delivery
**Peak Hours**: Before/after trains depart (high volume periods)
**Primary Delivery Areas**: Railway stations with home delivery option

**User Journey**:
1. Customer lands on website
2. Browses menu by category (veg, nonveg, desserts) or dietary tags (jain, spicy)
3. Searches for specific items
4. Adds items to cart with special instructions ("less spicy", "extra sauce")
5. Reviews bill (final amount with delivery charge)
6. Either orders via platform (Zomato/Swiggy) or WhatsApp directly
7. Provides delivery details (address for home, train info for railway)
8. Cart data persists between sessions

---

## Business Requirements

**Supported Ordering Platforms**:
- **Zomato**: Redirect link to restaurant's Zomato page
- **Swiggy**: Redirect link to restaurant's Swiggy page
- **Rail Restro**: Redirect link for railway-specific food delivery platform
- **WhatsApp Direct**: Direct messaging option bypassing aggregators, with WhatsApp Business number configured

**WhatsApp Integration**:
- Per-item special notes ("less spicy", "extra sauce", "no onions")
- Overall order special instructions ("doorbell broken, call on arrival")
- Bill summary showing subtotal + delivery = total (tax already included in price)
- Delivery details (address for home delivery, train #/seat/coach for railway)
- Full order formatting with emojis and line breaks for readability

**Delivery Options**:
- **Home Delivery**: Charge ₹40 (or configurable), free above ₹500 (or configurable)
- **Train Delivery**: Charge ₹50 (or configurable), free above ₹600 (or configurable)
- Railway-specific fields: Train number, seat number, coach letter
- Address field for home delivery with optional area/landmark

**Configuration Management**:
- Central config.json on Google Drive with business details, delivery charges, platform URLs
- Easy updates without code changes or redeployment
- Polling system detects config changes automatically

---

## Technical Requirements

**Frontend Stack**:
- React 18 with Vite 5 (blazing fast builds)
- TypeScript 5.6 for type safety
- Tailwind CSS 3.4 for styling
- HeadlessUI for accessible components
- React Router v6 for navigation
- Zustand for lightweight state management alongside Context API

**Data Sources**:
- **Google Sheets CSV**: Single sheet with all menu items, categories, tags, prices (tax-included), images, availability
- **Google Drive Config JSON**: Polling intervals, delivery charges, platform URLs, business info
- **localStorage**: Encrypted cart data + order history + cache hashes
- **sessionStorage**: Decrypted menu data + config (cleared on page close)

**Encryption Implementation**:
- Web Crypto API (SubtleCrypto) for client-side encryption
- AES-GCM-256 algorithm (authenticated encryption)
- PBKDF2 key derivation (100,000 iterations, SHA-256 hash)
- All cart items, notes, order history encrypted before storage
- Random IV per encryption for security

**Polling Configuration**:
- Menu polling: Every 30 minutes (configurable)
- Config polling: Every 15 minutes (configurable)
- Hash-based comparison (SHA-256) to avoid unnecessary downloads
- Silent background updates (no network spinners)
- Automatic retry on failure with exponential backoff

**Image Optimization**:
- WebP format for all images (smaller file size)
- Lazy loading with Intersection Observer API
- Blur-up placeholders during loading
- Responsive images with srcset for different screen sizes
- Image fallback (placeholder) if URL fails

**Performance Targets**:
- Initial page load: < 2 seconds on 3G
- Page navigation: < 500ms
- Lighthouse Performance: 95+ score
- First Contentful Paint (FCP): < 1.5s
- Largest Contentful Paint (LCP): < 2.5s

---

## Data Requirements

**Google Sheets Structure** (Single Sheet named "Menu"):

| Column | Type | Example | Required | Notes |
|--------|------|---------|----------|-------|
| id | String | `item-001` | Yes | Unique identifier |
| name | String | `Paneer Tikka` | Yes | Dish name |
| description | String | `Cottage cheese marinated in tandoori spices` | Yes | Max 100 chars |
| price | Number | `170` | Yes | **Final price with tax included** |
| categories | String | `veg,starters,bestseller` | Yes | Comma-separated, no spaces |
| dietaryTags | String | `jain,spicy` | Optional | Comma-separated, no spaces |
| imageUrl | String | `https://drive.google.com/uc?id=...` | Yes | Direct image URL |
| popular | Boolean | `TRUE` | Optional | Show in Popular section |
| available | Boolean | `TRUE` | Yes | Currently available? |

**Valid Category Values** (comma-separated):
- `veg` - Vegetarian
- `nonveg` - Non-vegetarian
- `vegan` - Vegan items
- `eggetarian` - Contains eggs
- `starters`, `mains`, `breads`, `rice`, `desserts`, `beverages`, `combos` - Sub-categories

**Valid Dietary Tag Values** (comma-separated):
- `jain` - No onion/garlic
- `vegan` - No animal products
- `glutenFree` - No gluten
- `nutFree` - No nuts
- `spicy` - Spicy dish
- `mild` - Mild spice

**Example Row**:
```csv
item-001,Paneer Tikka,Cottage cheese marinated in tandoori spices,170,"veg,starters,bestseller","jain,spicy",https://drive.google.com/uc?id=abc123,TRUE,TRUE
```

**Data Parsing**:
- Comma-separated values parsed into arrays client-side
- Empty category/tag fields default to `general`
- Boolean fields expect `TRUE` or `FALSE` (case-sensitive)
- Prices converted to numbers, validated as positive integers

---

## Performance Requirements

**Lighthouse Targets** (https://web.dev/performance):
- Performance Score: 95+ (green)
- Accessibility Score: 90+ (green)
- Best Practices Score: 95+ (green)
- SEO Score: 90+ (green)

**Load Time Targets**:
- Initial page load (3G): < 2 seconds
- Page navigation (menu → cart): < 500ms
- Image loading (visible images): < 1s
- Hover-triggered prefetch: < 100ms before click

**Core Web Vitals**:
- Largest Contentful Paint (LCP): < 2.5 seconds
- First Input Delay (FID): < 100ms
- Cumulative Layout Shift (CLS): < 0.1

**Network Optimization**:
- Code splitting: Lazy load pages and heavy components
- CSS minification: Bundled in main JS
- JavaScript minification and tree-shaking
- Service Worker caching: Stale-while-revalidate for images
- Image compression: WebP format, < 100KB per image

**Bundle Size Targets**:
- Main bundle: < 150KB (gzipped)
- Total JS (all chunks): < 250KB (gzipped)
- CSS bundled with JS: < 50KB (gzipped)

---

## Security Requirements

**localStorage Encryption**:
- All cart items encrypted with AES-GCM-256
- Encryption key derived from app secret using PBKDF2
- Random IV generated per encryption
- Encrypted data stored as base64 string
- Automatic encrypt/decrypt at storage layer

**Input Validation & XSS Prevention**:
- Sanitize all form inputs (names, notes, addresses)
- Remove HTML/JavaScript from user inputs
- Use DOMPurify library for HTML sanitization if needed
- React's built-in XSS protection for template interpolation

**Content Security Policy (CSP)**:
- Configured in Vercel deployment via `vercel.json`
- Restrict script sources to self + trusted CDNs
- Disable unsafe inline scripts and styles
- Prevent data exfiltration

**Data Handling**:
- No sensitive data (passwords, payment info) stored locally
- Cart data encrypted at rest
- No backend authentication (no servers to compromise)
- No API keys exposed in client code
- Environment variables for sensitive config (app secret)

**HTTPS Enforcement**:
- All connections over HTTPS (Vercel default)
- No fallback to HTTP
- Mixed content blocking enabled

---

## Success Metrics (Definition of Done)

**Functionality**:
- ✓ Menu items load from Google Sheets (all 50+ items visible)
- ✓ Categories and tags parse correctly (filtering works)
- ✓ Cart persists encrypted (reload page, items still there)
- ✓ Bill calculates correctly (subtotal + delivery, no tax line)
- ✓ Per-item notes saved (e.g., "less spicy")
- ✓ Overall order notes saved (e.g., "call on arrival")
- ✓ WhatsApp message generates with correct format
- ✓ Platform redirects work (Zomato, Swiggy, Rail Restro)
- ✓ Polling auto-updates menu (edit sheet, see update within 30 min)
- ✓ Resync notification appears on menu change
- ✓ Prefetching eliminates lag on pagination

**Performance**:
- ✓ Lighthouse score 95+ (Performance section)
- ✓ Initial load < 2 seconds on 3G
- ✓ Page navigation < 500ms
- ✓ Images lazy load correctly
- ✓ No jank or stuttering on scroll

**Security**:
- ✓ Cart data encrypted in localStorage (DevTools shows gibberish)
- ✓ No XSS vulnerabilities (inject `<script>alert('xss')</script>` → sanitized)
- ✓ CSP headers present in response headers
- ✓ No sensitive data in console logs

**Mobile Experience**:
- ✓ Responsive on 320px phones
- ✓ Buttons 44px+ (touch-friendly)
- ✓ Works on iOS Safari 14+
- ✓ Works on Android Chrome
- ✓ Touch scrolling smooth

**Testing**:
- ✓ 80%+ code coverage (unit tests)
- ✓ All unit tests passing
- ✓ All integration tests passing
- ✓ All E2E tests passing
- ✓ No console errors or warnings

**Documentation**:
- ✓ README.md written (overview, setup, features)
- ✓ SETUP_GUIDE.md written (step-by-step)
- ✓ Google Sheets template provided
- ✓ Config template provided
- ✓ Code comments explain complex logic

**Cost**:
- ✓ ₹0/month (free Vercel + Google services)
- ✓ No API quota exceeded
- ✓ No paid services required

---

## Non-Requirements (What We DON'T Build in MVP)

**Backend Services**:
- ❌ No Node.js backend server
- ❌ No database (SQL, MongoDB, etc.)
- ❌ No API endpoints
- ❌ No server-side rendering (pure static + client-side)

**Authentication & User Accounts**:
- ❌ No user login/signup
- ❌ No authentication system
- ❌ No user profiles
- ❌ No password management

**Payment Processing**:
- ❌ No payment gateway integration (Razorpay, Stripe, etc.)
- ❌ No online payment options
- ❌ No card/wallet processing
- ❌ Payment happens externally (WhatsApp or platform)

**Advanced Features**:
- ❌ No order tracking (real-time delivery tracking)
- ❌ No push notifications
- ❌ No SMS notifications
- ❌ No email confirmations
- ❌ No multi-language support
- ❌ No dark mode
- ❌ No user ratings/reviews
- ❌ No promo code system
- ❌ No loyalty points
- ❌ No admin dashboard

**Complex Integrations**:
- ❌ No Zomato API integration (only redirect links)
- ❌ No Swiggy API integration (only redirect links)
- ❌ No Twilio SMS integration
- ❌ No third-party payment webhooks

**Why These Are Excluded**:
- Keep MVP simple and focused (MVP = Minimum Viable Product)
- Reduce hosting costs (stay on free tier)
- Faster delivery (less to build)
- Can be added in Phase 2 if needed
- Current solution (WhatsApp + platform redirects) handles 90% of use case

---

## Technical Stack Summary

| Category | Technology | Reason |
|----------|-----------|--------|
| **Frontend** | React 18 + Vite 5 | Fast builds, HMR, production optimizations |
| **Language** | TypeScript 5.6 | Type safety, better DX, fewer bugs |
| **Styling** | Tailwind CSS 3.4 | Utility-first, responsive, no custom CSS |
| **UI Components** | HeadlessUI | Accessible, unstyled, composable |
| **Routing** | React Router v6 | Standard routing solution, nested routes |
| **State** | Context API + Zustand | Lightweight, no Redux boilerplate |
| **Encryption** | Web Crypto API | Native browser API, no external dependencies |
| **CSV Parsing** | PapaParse | Robust CSV parsing with error handling |
| **Hosting** | Vercel | Free tier, global CDN, auto-HTTPS |
| **Database** | Google Sheets | Free, easy to update, no server needed |
| **Config** | Google Drive JSON | Free storage, publicly shareable |
| **Testing** | Vitest + Playwright | Fast unit tests, real browser E2E tests |
| **CI/CD** | GitHub Actions | Free, integrates with GitHub |
| **Icons** | Lucide React | Tree-shakeable, lightweight SVG icons |

---

## Implementation Approach

**Development Phases**:
1. **Foundation** (Days 1-2): Project setup, tooling, folder structure
2. **Data Layer** (Days 3-4): Google Sheets integration, encryption, caching
3. **State Management** (Day 5): React Context, global state
4. **Polling System** (Day 6): Background sync, hash comparison, resync UX
5. **Smart Prefetching** (Day 7): Hover detection, image preloading
6. **Billing Logic** (Day 8): Cart totals, delivery charges (no tax)
7. **WhatsApp Integration** (Day 9): Message formatting with per-item/order notes
8. **UI Components** (Days 10-11): All pages, responsive design
9. **Performance** (Day 12): Lighthouse optimization, code splitting
10. **PWA Setup** (Day 13): Service Worker, offline support, install prompt
11. **Testing & QA** (Days 14-15): Unit, integration, E2E tests
12. **Deployment** (Day 16): Production setup, documentation

**Estimated Timeline**: 16 days
**Estimated Budget**: ₹0 (100% free services)
**Expected Result**: Production-ready website serving 50+ orders/day

---

## Key Assumptions & Decisions

1. **Tax in Price**: Prices in Google Sheets are final (tax already included) - no separate calculation
2. **Single Google Sheet**: All items in one sheet (not multiple sheets per category)
3. **Polling Not Push**: Background polling instead of WebSocket (simpler, free)
4. **Client-Side Only**: No backend server needed (Vercel static hosting)
5. **WhatsApp Primary**: WhatsApp chosen as primary direct channel (high adoption in India)
6. **CSV Over API**: Google Sheets CSV export instead of API (simpler auth)
7. **localStorage Encryption**: Cart encrypted by default (defense-in-depth)
8. **50+ Items Target**: Pagination at 10 items/page (handles expected growth)

---

This specification ensures complete clarity on what will be built, why it will be built, and how success will be measured. Every requirement is actionable and testable.
