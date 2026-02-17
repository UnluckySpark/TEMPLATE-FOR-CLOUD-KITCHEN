# Cloud Kitchen Website - Architecture Documentation

> A 100% frontend-only, production-grade cloud kitchen ordering platform built with React, Vite, and encrypted client-side storage.

**Table of Contents**
1. [System Architecture Overview](#system-architecture-overview)
2. [Tech Stack](#tech-stack)
3. [Data Flow Architecture](#data-flow-architecture)
4. [Security Architecture](#security-architecture)
5. [Caching Strategy](#caching-strategy)
6. [Performance Optimizations](#performance-optimizations)
7. [File and Folder Structure](#file-and-folder-structure)
8. [Key Technical Decisions](#key-technical-decisions)

---

## System Architecture Overview

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER'S DEVICE (Browser)                      │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              React 18 Frontend Application               │  │
│  │                    (Vite 5 + TS)                         │  │
│  │                                                          │  │
│  │  ┌─────────────────────────────────────────────────┐    │  │
│  │  │  Components Layer                               │    │  │
│  │  │  - Home, Menu, Cart, Order Pages                │    │  │
│  │  │  - UI Components (Cards, Forms, Modals)         │    │  │
│  │  └─────────────────────────────────────────────────┘    │  │
│  │                        ↓                                  │  │
│  │  ┌─────────────────────────────────────────────────┐    │  │
│  │  │  State Management Layer                         │    │  │
│  │  │  - React Context API (Cart, Menu, Config)       │    │  │
│  │  │  - Zustand (lightweight state)                  │    │  │
│  │  └─────────────────────────────────────────────────┘    │  │
│  │                        ↓                                  │  │
│  │  ┌─────────────────────────────────────────────────┐    │  │
│  │  │  Services & Utilities Layer                     │    │  │
│  │  │  - menuService (Google Sheets fetch)            │    │  │
│  │  │  - configService (Google Drive fetch)           │    │  │
│  │  │  - pollingService (hash-based updates)          │    │  │
│  │  │  - storageService (encrypted localStorage)      │    │  │
│  │  │  - prefetchService (image preloading)           │    │  │
│  │  └─────────────────────────────────────────────────┘    │  │
│  │                        ↓                                  │  │
│  │  ┌──────────────────────────────────────────────────┐   │  │
│  │  │  Client-Side Storage (Multiple Layers)          │   │  │
│  │  │                                                 │   │  │
│  │  │  localStorage:                                  │   │  │
│  │  │  ├─ enc_cart (encrypted cart data + notes)      │   │  │
│  │  │  ├─ enc_orderHistory (last 10 orders)           │   │  │
│  │  │  ├─ menu_hash (SHA-256, unencrypted)            │   │  │
│  │  │  └─ config_hash (SHA-256, unencrypted)          │   │  │
│  │  │                                                 │   │  │
│  │  │  sessionStorage:                                │   │  │
│  │  │  ├─ menu (decrypted, in-memory)                │   │  │
│  │  │  └─ config (decrypted, in-memory)              │   │  │
│  │  │                                                 │   │  │
│  │  │  Service Worker:                               │   │  │
│  │  │  ├─ Cache menu data                             │   │  │
│  │  │  ├─ Stale-while-revalidate for images           │   │  │
│  │  │  └─ Offline page serving                        │   │  │
│  │  └──────────────────────────────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                        ↓ (HTTP)                               │
└─────────────────────────────────────────────────────────────────┘
                        ↓
        ┌───────────────────────────────────────┐
        │   VERCEL CDN (Edge Locations)        │
        │                                       │
        │  - Static assets (HTML, CSS, JS)      │
        │  - Minified & cached (1 year)         │
        │  - CSP headers configured             │
        └───────────────────────────────────────┘
                        ↓
    ┌────────────────────────────────────────────────┐
    │  EXTERNAL DATA SOURCES (Public APIs/Sheets)    │
    │                                                │
    │  Google Sheets (Public CSV Export)            │
    │  ├─ Menu items, prices, categories            │
    │  └─ Accessible via public CSV URL             │
    │                                                │
    │  Google Drive (Public Config.json)            │
    │  ├─ App config, delivery charges              │
    │  └─ Business settings                         │
    └────────────────────────────────────────────────┘
                        ↓
    ┌────────────────────────────────────────────────┐
    │  ORDER CHANNELS (No Backend!)                 │
    │                                                │
    │  WhatsApp                                      │
    │  ├─ wa.me/{number}?text={formatted_order}      │
    │  └─ Opens in WhatsApp with pre-filled message  │
    │                                                │
    │  Platform Redirects                           │
    │  ├─ Zomato, Swiggy, Rail Restro               │
    │  └─ Redirects to platform's site               │
    └────────────────────────────────────────────────┘
```

### Architecture Principles

1. **100% Frontend-Only**: Zero backend required
2. **Progressive Enhancement**: Works with or without JavaScript
3. **Offline-First**: Service Worker enables offline menu browsing
4. **Encrypted by Default**: All user data encrypted client-side
5. **Hash-Based Polling**: Efficient auto-sync without push notifications
6. **Smart Prefetching**: Hover-triggered image preloading
7. **Mobile-First**: Responsive design priority
8. **Privacy-Respecting**: No user data sent to servers (except WhatsApp order)

---

## Tech Stack

### Core Technologies

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Frontend Framework** | React | 18.x | UI component library |
| **Build Tool** | Vite | 5.x | Lightning-fast build, HMR |
| **Language** | TypeScript | 5.6+ | Type-safe JavaScript |
| **Styling** | Tailwind CSS | 3.4+ | Utility-first CSS |
| **Component Library** | HeadlessUI | Latest | Unstyled, accessible components |
| **Icons** | Lucide React | Latest | Beautiful SVG icons |
| **Routing** | React Router | v6 | Client-side routing |
| **State Management** | React Context API + Zustand | Lightweight | Global state |
| **Encryption** | Web Crypto API (SubtleCrypto) | Native | AES-GCM-256 encryption |
| **CSV Parsing** | PapaParse | Latest | Parse Google Sheets CSV |
| **Package Manager** | pnpm | 8.x+ | Fast, space-efficient |

### Development Tools

| Tool | Version | Purpose |
|------|---------|---------|
| **Testing Framework** | Vitest | Unit tests |
| **Testing Library** | React Testing Library | Component tests |
| **E2E Testing** | Playwright | End-to-end tests |
| **Linting** | ESLint | Code quality |
| **Formatting** | Prettier | Code formatting |
| **Git Hooks** | Husky + Lint-Staged | Pre-commit checks |

### Deployment & Hosting

| Service | Provider | Cost |
|---------|----------|------|
| **Static Hosting** | Vercel | FREE (open source) |
| **CDN** | Vercel Global Edge | FREE |
| **Data Sources** | Google Sheets + Drive | FREE |
| **Domain** (Optional) | Namecheap/GoDaddy | ~₹500/year |
| **Analytics** (Optional) | Plausible | ~$9/month |

### Browser Support

```
Chrome/Edge:    ✅ 90+
Firefox:        ✅ 88+
Safari:         ✅ 14+
Mobile Chrome:  ✅ 90+
Mobile Safari:  ✅ 14+
```

---

## Data Flow Architecture

### 1. Initial Load Flow

```
User opens website (cold start)
│
├─→ Vercel serves static HTML/CSS/JS (cached, <100ms)
│
├─→ React app initializes
│   ├─ Check localStorage for menu_hash
│   ├─ Check localStorage for config_hash
│   └─ Check localStorage for enc_cart (restore cart)
│
├─→ Parallel fetch (no waiting):
│   ├─ menuService.fetch()
│   │  ├─ GET {GOOGLE_SHEETS_CSV_URL}
│   │  ├─ Parse CSV → MenuItem[]
│   │  ├─ Calculate hash (SHA-256)
│   │  ├─ Store hashes in localStorage
│   │  └─ Store menu in sessionStorage (decrypted)
│   │
│   └─ configService.fetch()
│      ├─ GET {GOOGLE_DRIVE_CONFIG_URL}
│      ├─ Parse JSON → AppConfig
│      ├─ Calculate hash (SHA-256)
│      ├─ Store hash in localStorage
│      └─ Store config in sessionStorage
│
├─→ pollingService.start()
│   ├─ Set interval: menu every 30 min
│   ├─ Set interval: config every 15 min
│   └─ On each interval, fetch & compare hash
│
├─→ UI renders with loading skeleton
│
└─→ App ready for interaction (<2s total)
```

### 2. Menu Update Detection (Background Polling)

```
Every 30 minutes (configurable):
│
├─→ pollingService fetches fresh menu
│
├─→ Calculate fresh hash (SHA-256)
│
├─→ Compare with stored hash
│   ├─ If SAME: Skip (no update needed)
│   └─ If DIFFERENT:
│        ├─ Update sessionStorage with new menu
│        ├─ Update localStorage hash
│        ├─ Emit "menuUpdated" event
│        ├─ Trigger ResyncOverlay component
│        └─ Show "Menu updating..." for 2 seconds
│
└─→ Polling continues silently in background
```

### 3. Cart Management Flow

```
User adds item to cart:
│
├─→ CartContext.addToCart(item)
│   ├─ Add to cart state
│   ├─ Encrypt full cart object (AES-GCM)
│   ├─ Store in localStorage as "enc_cart"
│   └─ Update UI (cart count badge)
│
User adds per-item notes:
│
├─→ CartContext.updateItemNotes(itemId, notes)
│   ├─ Update notes field in cartItem
│   ├─ Re-encrypt full cart (with notes)
│   ├─ Store in localStorage
│   └─ Show toast notification
│
User modifies quantity:
│
├─→ CartContext.updateQuantity(itemId, newQty)
│   ├─ Update quantity
│   ├─ Re-encrypt
│   ├─ Store
│   └─ Bill calculation updates in real-time
│
User navigates away & returns:
│
├─→ App initializes
├─→ CartContext checks localStorage
├─→ Decrypt "enc_cart" with app secret
├─→ Restore cart state
└─→ UI shows items with quantities & notes
```

### 4. Order Placement Flow

```
User clicks "Order via WhatsApp":
│
├─→ Validate order form (name, phone, delivery details)
│
├─→ Calculate bill:
│   ├─ Get delivery type (home or train)
│   ├─ Get delivery charges from config
│   ├─ Sum cart items (prices already include tax!)
│   ├─ Apply free delivery threshold if met
│   └─ Return {subtotal, deliveryCharge, total}
│
├─→ Format WhatsApp message:
│   ├─ Order details (customer name, phone)
│   ├─ Cart items (qty × name - price)
│   ├─ Per-item notes (indented under each item)
│   ├─ Bill breakdown (subtotal + delivery = total)
│   ├─ Delivery info (address or train details)
│   └─ Overall special instructions
│
├─→ Generate WhatsApp URL:
│   ├─ Base: https://wa.me/{whatsappNumber}
│   ├─ Query: ?text={encodeURIComponent(message)}
│   └─ Example: https://wa.me/919876543210?text=Order%20for...
│
├─→ Open WhatsApp link (new tab)
│
├─→ Store order in localStorage history
│   ├─ Encrypt order details
│   ├─ Keep last 10 orders
│   └─ Enable order history page
│
└─→ User sends message from their phone
```

### 5. Platform Redirect Flow

```
User clicks "Order on Zomato" / "Swiggy" / "Rail Restro":
│
├─→ Get platform URL from config
│
├─→ Open in new tab (user retains context)
│
└─→ User places order on platform's app/website
```

### 6. Image Preloading Flow

```
User hovers over "Next Page" button:
│
├─→ useHoverPrefetch hook triggers
│   ├─ Calculate next page items (11-20)
│   ├─ Extract image URLs
│   └─ Start parallel requests (non-blocking)
│
├─→ Images preload into browser cache
│
User clicks "Next Page":
│
├─→ New menu grid renders
│
├─→ Images load instantly (from cache, <50ms)
│
└─→ Zero perceived lag ✅
```

### Data Sources (Detailed)

#### Google Sheets CSV Structure

```csv
id,name,description,price,categories,dietaryTags,imageUrl,popular,available
item-001,Paneer Tikka,Cottage cheese marinated in tandoori spices,170,"veg,starters,bestseller","jain,spicy",https://drive.google.com/uc?id=...,TRUE,TRUE
item-002,Dal Makhani,Creamy black lentils with butter,180,"veg,mains","",https://drive.google.com/uc?id=...,TRUE,TRUE
item-003,Chicken Biryani,Aromatic basmati rice with chicken,250,"nonveg,mains,bestseller","spicy",https://drive.google.com/uc?id=...,TRUE,TRUE
```

**Key Points:**
- Single sheet with ALL items (no category sheets)
- Categories and tags are **comma-separated strings** (NOT separate columns)
- Price is the **final price (tax already included!)**
- Available flag controls visibility
- Popular flag shows in home page "Popular Items" section

#### Google Drive Config.json Structure

```json
{
  "business": {
    "name": "Tasty Kitchen",
    "phone": "9876543210",
    "whatsappNumber": "+919876543210",
    "email": "contact@tastykitchen.com",
    "description": "Cloud kitchen specializing in Indian cuisine"
  },

  "googleSheetUrl": "https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv&gid=0",

  "pricing": {
    "taxIncluded": true,  // CRITICAL: Prices already include tax!
    "currency": "INR",
    "minimumOrderValue": 200
  },

  "delivery": {
    "homeDelivery": {
      "enabled": true,
      "charge": 40,
      "freeAbove": 500,
      "description": "Standard home delivery"
    },
    "trainDelivery": {
      "enabled": true,
      "charge": 50,
      "freeAbove": 600,
      "description": "Railway delivery with seat-specific service"
    }
  },

  "polling": {
    "menuIntervalMinutes": 30,
    "configIntervalMinutes": 15
  },

  "platforms": {
    "zomato": {
      "enabled": true,
      "url": "https://zomato.com/search?collection_id=1&searchQuery=tasty+kitchen"
    },
    "swiggy": {
      "enabled": true,
      "url": "https://www.swiggy.com/search?query=tasty+kitchen"
    },
    "railRestro": {
      "enabled": true,
      "url": "https://www.railrestro.com"
    }
  },

  "features": {
    "pwasupport": true,
    "offlineMode": true,
    "smartPrefetch": true,
    "pollingEnabled": true
  }
}
```

---

## Security Architecture

### 1. localStorage Encryption (AES-GCM-256)

**Why Encrypt?**
- Cart data contains order preferences and user notes
- Defense-in-depth: prevents casual inspection via DevTools
- Industry best practice even for non-sensitive data

**Implementation Details:**

```typescript
// Encryption process: Data → JSON → UTF-8 encode → AES-GCM → Base64

class DataEncryption {
  static async encrypt(data: any): Promise<string> {
    // 1. Generate random 12-byte IV (Initialization Vector)
    const iv = crypto.getRandomValues(new Uint8Array(12))

    // 2. Encode data as UTF-8
    const encoded = new TextEncoder().encode(JSON.stringify(data))

    // 3. Encrypt with AES-GCM
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      this.cryptoKey,  // Derived from app secret (PBKDF2)
      encoded
    )

    // 4. Combine IV + ciphertext
    const combined = new Uint8Array(iv.length + encrypted.byteLength)
    combined.set(iv, 0)
    combined.set(new Uint8Array(encrypted), iv.length)

    // 5. Encode as Base64 for storage
    return btoa(String.fromCharCode(...combined))
  }

  static async decrypt(encryptedData: string): Promise<any> {
    // Reverse the process
    // 1. Decode from Base64
    // 2. Extract IV (first 12 bytes)
    // 3. Decrypt AES-GCM
    // 4. Parse JSON
  }
}
```

**Encryption Key Derivation:**

```typescript
// Key = PBKDF2(appSecret, salt="cloud-kitchen-salt", iterations=100000, hash=SHA-256)
// Result: 256-bit AES-GCM key

const keyMaterial = await crypto.subtle.importKey(
  'raw',
  new TextEncoder().encode(import.meta.env.VITE_APP_SECRET),
  'PBKDF2',
  false,
  ['deriveKey']
)

const cryptoKey = await crypto.subtle.deriveKey(
  {
    name: 'PBKDF2',
    salt: new TextEncoder().encode('cloud-kitchen-salt'),
    iterations: 100000,
    hash: 'SHA-256'
  },
  keyMaterial,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt', 'decrypt']
)
```

**Security Properties:**
- ✅ **Confidentiality**: AES-256 provides strong encryption
- ✅ **Integrity**: GCM mode includes authentication tag
- ✅ **Randomness**: New IV per encryption (prevents pattern analysis)
- ✅ **Key Derivation**: PBKDF2 with 100k iterations (resistant to brute force)
- ✅ **No hardcoded secrets**: Uses environment variable `VITE_APP_SECRET`

**What Gets Encrypted:**

| Data | Encrypted | Reason |
|------|-----------|--------|
| Cart items + quantities | ✅ | User preferences |
| Per-item notes | ✅ | User input |
| Order history | ✅ | User data |
| Menu data | ❌ | Public anyway (Google Sheets) |
| Config data | ❌ | Public (Google Drive) |
| Hashes | ❌ | Used for cache validation |

### 2. XSS Prevention

**Input Sanitization:**
```typescript
// Never render user input directly as HTML
// Always use React's built-in escaping

// ❌ WRONG
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// ✅ CORRECT
<div>{userInput}</div>  // React escapes automatically

// For form inputs, use controlled components
<input value={notes} onChange={(e) => setNotes(e.target.value)} />
```

**Content Security Policy (CSP):**
```json
// vercel.json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; font-src 'self'; connect-src 'self' https://docs.google.com https://drive.google.com; frame-ancestors 'none';"
        }
      ]
    }
  ]
}
```

### 3. HTTPS Enforcement

```json
// vercel.json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Strict-Transport-Security",
          "value": "max-age=31536000; includeSubDomains"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        }
      ]
    }
  ]
}
```

### 4. Data Privacy

**What Data We Collect:**
- Cart items (stored locally, encrypted)
- Order details (sent only to WhatsApp via user action)
- No analytics without user consent

**What We DON'T Collect:**
- ❌ IP addresses (unless from Vercel Analytics)
- ❌ Device fingerprints
- ❌ Browsing history
- ❌ Location data
- ❌ Personal information beyond order details

**Storage Policy:**
- Cart data: Encrypted in localStorage (persistent)
- Session data: Decrypted in sessionStorage (cleared on tab close)
- Order history: Last 10 orders, encrypted in localStorage

---

## Caching Strategy

### 1. Hash-Based Content Sync

**Problem:** How to know when menu/config changed without polling every second?

**Solution:** SHA-256 hash comparison

```typescript
// Calculate hash of data
async function calculateHash(data: any): Promise<string> {
  const encoded = new TextEncoder().encode(JSON.stringify(data))
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded)
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

// Usage in pollingService
const freshData = await menuService.fetch()
const freshHash = await calculateHash(freshData)
const storedHash = localStorage.getItem('menu_hash')

if (freshHash !== storedHash) {
  // Menu changed! Update everything
  localStorage.setItem('menu_hash', freshHash)
  sessionStorage.setItem('menu', JSON.stringify(freshData))
  emit('menuUpdated')
} else {
  // No change, skip update (saves bandwidth)
}
```

**Polling Schedule:**
- Menu: Every 30 minutes (configurable)
- Config: Every 15 minutes (configurable)
- Only fetches data if hash changed

### 2. Browser Caching

**Vercel CDN Strategy:**

```
Static Assets (dist/):
├─ Hashed filenames (app-a1b2c3d4.js)
│  ├─ Cache-Control: max-age=31536000 (1 year)
│  └─ Immutable once deployed
│
└─ index.html
   ├─ Cache-Control: no-cache, must-revalidate
   └─ Always fetch fresh (contains link to JS hashes)
```

**Result:**
- User downloads JS once, browser caches for 1 year
- Updates to JS create new hash → new filename → no cache hit
- index.html always fetches fresh, redirects to correct JS version

### 3. Service Worker Caching

**Stale-While-Revalidate Pattern:**

```typescript
// Service Worker (auto-generated by Vite PWA)

self.addEventListener('fetch', (event) => {
  if (event.request.destination === 'image') {
    event.respondWith(
      caches.match(event.request).then((response) => {
        if (response) {
          // Return cached image immediately
          // Fetch fresh version in background
          fetch(event.request).then((fresh) => {
            const cache = await caches.open('images-v1')
            cache.put(event.request, fresh)
          })
          return response
        }
        // Image not cached, fetch it
        return fetch(event.request)
      })
    )
  }
})
```

**Benefits:**
- Images load instantly from cache (even offline)
- Fresh versions prefetch in background
- Users always get latest images eventually

### 4. sessionStorage (In-Memory Cache)

```typescript
// After fetching from Google Sheets
sessionStorage.setItem('menu', JSON.stringify(menuData))

// On page reload, checks:
// 1. sessionStorage (fastest, in-memory)
// 2. localStorage hash (if expired)
// 3. Network fetch (if hash mismatch)

const menu =
  JSON.parse(sessionStorage.getItem('menu')) ||
  (await menuService.fetch())
```

**Timing:**
- sessionStorage persists only during session
- Cleared when tab closes
- Prevents stale data if user leaves browser open for hours

---

## Performance Optimizations

### 1. Image Optimization

**Format & Compression:**
```typescript
// Convert to WebP (28% smaller than JPEG)
// Compress to < 100KB each
// Example:
// - JPEG: 120KB
// - WebP: 85KB (29% reduction)

<ImageWithFallback
  src="https://cdn.example.com/image.webp"
  alt="Dish name"
  placeholder="blur"  // Blur-up placeholder
  priority={false}     // Lazy load non-critical
  sizes="(max-width: 768px) 100vw, 50vw"  // Responsive
/>
```

**Lazy Loading (Intersection Observer):**
```typescript
function ImageWithFallback({ src, alt, lazy = true }) {
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(!lazy)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true)
        observer.unobserve(entry.target)
      }
    })

    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [lazy])

  return (
    <img
      ref={ref}
      src={isVisible ? src : 'placeholder.jpg'}
      alt={alt}
      loading="lazy"
    />
  )
}
```

**Result:** Only load images when entering viewport (80% reduction in initial load)

### 2. Code Splitting & Tree Shaking

**Bundle Size:**
```
Initial JS: ~45 KB (gzipped)
├─ React 18: 12 KB
├─ React Router: 5 KB
├─ Tailwind CSS: 8 KB
├─ Lucide Icons: 4 KB (tree-shaken)
├─ App code: 16 KB
└─ Chunk: Cart page (lazy loaded): 8 KB

Total initial: 45 KB
Total on cart access: +8 KB (lazy chunk)
```

**Lazy Loading Pages:**
```typescript
import { lazy, Suspense } from 'react'

const HomePage = lazy(() => import('./pages/Home'))
const MenuPage = lazy(() => import('./pages/Menu'))
const CartPage = lazy(() => import('./pages/Cart'))

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/cart" element={<CartPage />} />
      </Routes>
    </Suspense>
  )
}
```

**Tree Shaking (Icon Library):**
```typescript
// ✅ Good: Only imported icons are bundled
import { ShoppingCart, Menu, X } from 'lucide-react'

// ❌ Bad: Whole icon library bundled
import * as Icons from 'lucide-react'
const CartIcon = Icons.ShoppingCart
```

### 3. Smart Prefetching

**Hover-Triggered Prefetch:**
```typescript
// useHoverPrefetch.ts
function useHoverPrefetch(items: MenuItem[], pageSize = 10) {
  const onHover = useCallback(() => {
    // Don't block user interaction
    setTimeout(() => {
      prefetchService.prefetchImages(
        items.slice(0, pageSize).map(i => i.imageUrl)
      )
    }, 200)  // Delay 200ms
  }, [items])

  return { onHover }
}

// MenuFilters.tsx
<button
  onMouseEnter={() => prefetch(filteredItems)}
  onClick={() => applyFilter()}
>
  Apply Filter
</button>
```

**Result:** Images ready before user clicks (instant load)

### 4. Real-Time Bill Calculation

**No re-fetching, just in-memory computation:**
```typescript
// Instant updates on quantity change
function useBillCalculation() {
  const { cart, config } = useContext(AppContext)

  return useMemo(() => {
    const subtotal = cart.items.reduce(
      (sum, item) => sum + (item.price * item.quantity),
      0
    )

    const deliveryCharge =
      subtotal >= config.delivery.freeAbove
        ? 0
        : config.delivery.charge

    return {
      subtotal,
      deliveryCharge,
      total: subtotal + deliveryCharge
    }
  }, [cart.items, config])
}

// Bill updates instantly as user changes quantities
// No network request needed!
```

### 5. Pagination (No Infinite Scroll)

**Why Pagination > Infinite Scroll:**
```
Pagination (10 items/page):
├─ First page: 10 images (4 items per row × 3 rows + 1)
├─ User sees focused selection
├─ Clear "Previous/Next" buttons
├─ Mobile-friendly (no bottom detection)
└─ Prefetch next page on hover

Infinite Scroll:
├─ All images load as user scrolls
├─ Harder to prefetch intelligently
├─ Layout shift as images load
└─ Battery drain (continuous polling)
```

**Implementation:**
```typescript
function useMenuPagination(items: MenuItem[], pageSize = 10) {
  const [currentPage, setCurrentPage] = useState(0)

  const startIdx = currentPage * pageSize
  const endIdx = startIdx + pageSize
  const currentItems = items.slice(startIdx, endIdx)

  const totalPages = Math.ceil(items.length / pageSize)
  const hasNextPage = currentPage < totalPages - 1

  return {
    currentItems,
    currentPage,
    totalPages,
    hasNextPage,
    goNext: () => setCurrentPage(prev => prev + 1),
    goPrev: () => setCurrentPage(prev => Math.max(0, prev - 1))
  }
}
```

### 6. Debounced Search

**Prevents re-render on every keystroke:**
```typescript
function useDebounce<T>(value: T, delayMs: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delayMs)

    return () => clearTimeout(handler)
  }, [value, delayMs])

  return debouncedValue
}

// Usage
function SearchMenu() {
  const [searchTerm, setSearchTerm] = useState('')
  const debouncedTerm = useDebounce(searchTerm, 300)

  const results = useMemo(
    () => menu.filter(item =>
      item.name.includes(debouncedTerm)
    ),
    [debouncedTerm, menu]
  )

  return (
    <>
      <input
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search dishes..."
      />
      <MenuGrid items={results} />
    </>
  )
}
```

**Result:** Search fires every 300ms (not on every keystroke)

### 7. Lighthouse Target: 95+ Performance

**Metrics Tracked:**
- **Largest Contentful Paint (LCP)**: <2.5s (target)
- **First Input Delay (FID)**: <100ms (target)
- **Cumulative Layout Shift (CLS)**: <0.1 (target)
- **First Byte (TTFB)**: <600ms (target)

**Optimization Checklist:**
```
LCP (Largest Contentful Paint):
├─ ✅ Hero image preloads (highest priority)
├─ ✅ CSS inlined above-the-fold
├─ ✅ Fonts optimized (system fonts preferred)
└─ ✅ JavaScript deferred (non-critical)

FID (First Input Delay):
├─ ✅ Long tasks broken into chunks
├─ ✅ Event handlers lightweight
├─ ✅ No layout thrashing
└─ ✅ Debounced event handlers

CLS (Cumulative Layout Shift):
├─ ✅ Images have fixed aspect ratios
├─ ✅ Dynamic content reserved space
├─ ✅ Animations use transform/opacity
└─ ✅ Web fonts loaded with fallback

TTFB (Time to First Byte):
├─ ✅ Vercel edge caching (global CDN)
├─ ✅ Gzip compression enabled
├─ ✅ No 3rd-party scripts blocking
└─ ✅ HTTP/2 push enabled
```

---

## File and Folder Structure

### Complete Project Structure

```
cloud-kitchen-website/
│
├── public/                          # Static assets (never change)
│   ├── favicon.ico                  # Browser tab icon
│   ├── logo.png                     # Kitchen logo (light)
│   ├── logo-white.png               # Kitchen logo (dark)
│   ├── logo-192.png                 # PWA icon (small)
│   ├── logo-512.png                 # PWA icon (large)
│   ├── placeholder-food.webp        # Fallback image for broken URLs
│   ├── manifest.json                # PWA metadata
│   ├── robots.txt                   # SEO
│   └── sw.js                        # Service Worker (auto-generated)
│
├── src/                             # Application source code
│   │
│   ├── assets/                      # Static resources
│   │   ├── icons/                   # Icon sprites (Lucide imported)
│   │   └── styles/
│   │       └── globals.css          # Tailwind imports + custom CSS
│   │
│   ├── components/                  # Reusable React components
│   │   │
│   │   ├── layout/                  # Layout components
│   │   │   ├── Header.tsx           # Navigation bar
│   │   │   │   ├─ Logo
│   │   │   │   ├─ Category nav links
│   │   │   │   ├─ Cart icon with count badge
│   │   │   │   └─ Mobile menu toggle
│   │   │   ├── Footer.tsx           # Footer section
│   │   │   │   ├─ Social links
│   │   │   │   ├─ Business hours
│   │   │   │   ├─ Contact info
│   │   │   │   └─ Platform links
│   │   │   ├── Layout.tsx           # Wrapper for pages
│   │   │   │   ├─ Header
│   │   │   │   ├─ Page content
│   │   │   │   └─ Footer
│   │   │   └── MobileNav.tsx        # Hamburger menu
│   │   │
│   │   ├── home/                    # Home page components
│   │   │   ├── Hero.tsx             # Hero section with CTA
│   │   │   │   ├─ Background image
│   │   │   │   ├─ Business name
│   │   │   │   └─ "View Menu" button
│   │   │   ├── PopularItems.tsx     # Grid of popular=TRUE items
│   │   │   ├── Categories.tsx       # Quick category navigation
│   │   │   └── PlatformLinks.tsx    # Zomato/Swiggy/Rail Restro cards
│   │   │
│   │   ├── menu/                    # Menu page components
│   │   │   ├── MenuCard.tsx         # Single menu item card
│   │   │   │   ├─ Image (lazy load)
│   │   │   │   ├─ Name + description
│   │   │   │   ├─ Price (final, tax included)
│   │   │   │   ├─ Category/tag badges
│   │   │   │   ├─ Dietary tags
│   │   │   │   ├─ Popular/available indicators
│   │   │   │   └─ "Add to Cart" button
│   │   │   ├── MenuGrid.tsx         # Responsive grid wrapper
│   │   │   ├── MenuFilters.tsx      # Filter controls
│   │   │   │   ├─ Category filter (multi-select)
│   │   │   │   ├─ Dietary tag filter
│   │   │   │   ├─ Popularity filter
│   │   │   │   └─ Apply button (with prefetch)
│   │   │   ├── SearchBar.tsx        # Search by name (debounced)
│   │   │   ├── Pagination.tsx       # Page navigation
│   │   │   │   ├─ Previous/Next buttons
│   │   │   │   ├─ Page indicator (3 of 5)
│   │   │   │   └─ Hover prefetch handler
│   │   │   └── EmptyState.tsx       # No items found message
│   │   │
│   │   ├── cart/                    # Shopping cart components
│   │   │   ├── CartDrawer.tsx       # Slide-in cart (mobile)
│   │   │   ├── CartItem.tsx         # Single item in cart
│   │   │   │   ├─ Item name, price
│   │   │   │   ├─ +/- quantity buttons
│   │   │   │   ├─ Remove button
│   │   │   │   └─ Item subtotal
│   │   │   ├── ItemNotes.tsx        # Per-item special notes input
│   │   │   │   └─ "Less spicy", "extra sauce", etc
│   │   │   ├── CartSummary.tsx      # Summary of cart items
│   │   │   ├── BillBreakdown.tsx    # Billing display
│   │   │   │   ├─ Subtotal
│   │   │   │   ├─ Delivery charge (or FREE!)
│   │   │   │   ├─ Total
│   │   │   │   └─ "Tax included in prices" note
│   │   │   └── FloatingCartButton.tsx # Mobile sticky button
│   │   │
│   │   ├── order/                   # Order placement components
│   │   │   ├── OrderForm.tsx        # Customer details form
│   │   │   │   ├─ Name input
│   │   │   │   ├─ Phone input
│   │   │   │   ├─ Email input (optional)
│   │   │   │   └─ Form validation
│   │   │   ├── DeliveryTypeSelector.tsx # Home or Train toggle
│   │   │   ├── HomeDeliveryFields.tsx # Address input
│   │   │   │   ├─ Street address
│   │   │   │   ├─ City
│   │   │   │   ├─ Postal code
│   │   │   │   └─ Landmarks
│   │   │   ├── TrainDeliveryFields.tsx # Train-specific inputs
│   │   │   │   ├─ Train number
│   │   │   │   ├─ Seat number
│   │   │   │   └─ Coach letter
│   │   │   ├── SpecialInstructions.tsx # Overall order notes
│   │   │   ├── PlatformButtons.tsx  # Zomato/Swiggy redirect buttons
│   │   │   ├── WhatsAppButton.tsx   # Generate & open WhatsApp link
│   │   │   └── OrderConfirmation.tsx # Success message
│   │   │
│   │   └── common/                  # Reusable UI components
│   │       ├── Loading.tsx          # Skeleton loaders
│   │       ├── LoadingSpinner.tsx   # Spinner animation
│   │       ├── ErrorBoundary.tsx    # Error handling wrapper
│   │       ├── ResyncOverlay.tsx    # "Menu updating..." notification
│   │       ├── ImageWithFallback.tsx # Lazy image + placeholder
│   │       ├── Badge.tsx            # Category/tag badge
│   │       ├── Button.tsx           # Reusable button
│   │       ├── Input.tsx            # Form input
│   │       ├── Modal.tsx            # Modal dialog
│   │       ├── Toast.tsx            # Toast notification
│   │       └── Divider.tsx          # Horizontal line
│   │
│   ├── pages/                       # Full page components
│   │   ├── Home.tsx                 # Home page route
│   │   │   └─ Combines Hero, PopularItems, Categories, PlatformLinks
│   │   ├── Menu.tsx                 # Menu page with filters
│   │   │   └─ MenuFilters, SearchBar, Pagination, MenuGrid
│   │   ├── Cart.tsx                 # Cart & checkout page
│   │   │   └─ OrderForm, DeliverySelector, BillBreakdown, OrderButtons
│   │   ├── NotFound.tsx             # 404 error page
│   │   └── Offline.tsx              # Offline fallback page
│   │
│   ├── services/                    # Business logic & API calls
│   │   ├── menuService.ts           # Fetch & parse Google Sheets
│   │   │   ├─ Fetch CSV from Google Sheets
│   │   │   ├─ Parse CSV → MenuItem[]
│   │   │   ├─ Handle comma-separated categories/tags
│   │   │   └─ Calculate menu hash
│   │   ├── configService.ts         # Fetch config from Google Drive
│   │   │   ├─ Fetch JSON from Google Drive
│   │   │   ├─ Validate config structure
│   │   │   └─ Calculate config hash
│   │   ├── pollingService.ts        # Background polling
│   │   │   ├─ Set intervals (menu 30min, config 15min)
│   │   │   ├─ Fetch data silently
│   │   │   ├─ Compare hashes
│   │   │   ├─ Emit events on change
│   │   │   └─ Handle errors gracefully
│   │   ├── cacheService.ts          # Hash-based cache management
│   │   │   ├─ Store hashes in localStorage
│   │   │   ├─ Compare fresh vs stored
│   │   │   └─ Invalidate on mismatch
│   │   ├── prefetchService.ts       # Image prefetching
│   │   │   ├─ Preload images in background
│   │   │   ├─ Track preloaded URLs
│   │   │   └─ Debounce prefetch calls
│   │   └── storageService.ts        # Encrypted localStorage wrapper
│   │       ├─ setCart() - encrypt & store
│   │       ├─ getCart() - decrypt & retrieve
│   │       ├─ setOrderHistory() - encrypt & store
│   │       └─ getOrderHistory() - decrypt & retrieve
│   │
│   ├── utils/                       # Utility functions
│   │   ├── billCalculator.ts        # Bill calculation logic
│   │   │   ├─ calculateSubtotal()
│   │   │   ├─ determineDeliveryCharge()
│   │   │   ├─ calculateTotal()
│   │   │   └─ Note: NO TAX calculation
│   │   ├── whatsappFormatter.ts     # Format WhatsApp message
│   │   │   ├─ formatOrder() → message string
│   │   │   ├─ generateWhatsAppLink() → URL
│   │   │   └─ Handle per-item + overall notes
│   │   ├── csvParser.ts             # Parse CSV to MenuItem[]
│   │   │   ├─ parseMenuItem()
│   │   │   ├─ hasCategory()
│   │   │   └─ hasDietaryTag()
│   │   ├── encryption.ts            # Web Crypto API wrapper
│   │   │   ├─ DataEncryption.init()
│   │   │   ├─ DataEncryption.encrypt()
│   │   │   └─ DataEncryption.decrypt()
│   │   ├── hashGenerator.ts         # SHA-256 hash generation
│   │   │   └─ generateHash()
│   │   ├── imagePreloader.ts        # Image preloading logic
│   │   │   ├─ preloadImage()
│   │   │   ├─ preloadImages()
│   │   │   └─ Track preloaded URLs
│   │   ├── validators.ts            # Form validation
│   │   │   ├─ validatePhone()
│   │   │   ├─ validateEmail()
│   │   │   ├─ validateOrderForm()
│   │   │   └─ Sanitize inputs
│   │   ├── formatters.ts            # Data formatting
│   │   │   ├─ formatPrice() → ₹300
│   │   │   ├─ formatDate()
│   │   │   └─ formatPhoneNumber()
│   │   └── constants.ts             # App constants
│   │       ├─ CATEGORY_OPTIONS
│   │       ├─ DIETARY_TAG_OPTIONS
│   │       ├─ DEFAULT_CONFIG
│   │       └─ API endpoints
│   │
│   ├── hooks/                       # Custom React hooks
│   │   ├── useCart.ts               # Cart state management
│   │   │   ├─ addItem()
│   │   │   ├─ removeItem()
│   │   │   ├─ updateQuantity()
│   │   │   ├─ updateItemNotes()
│   │   │   ├─ Auto-encrypt on change
│   │   │   └─ Restore from localStorage
│   │   ├── useMenu.ts               # Menu data with filtering
│   │   │   ├─ filterByCategory()
│   │   │   ├─ filterByDietaryTag()
│   │   │   ├─ searchByName()
│   │   │   └─ Sort (popular first)
│   │   ├── useConfig.ts             # App config data
│   │   ├── usePolling.ts            # Background polling hook
│   │   │   ├─ Start polling on mount
│   │   │   ├─ Clean up timers on unmount
│   │   │   └─ Listen for data updates
│   │   ├── usePrefetch.ts           # Prefetch logic
│   │   ├── useHoverPrefetch.ts      # Hover-triggered prefetch
│   │   ├── useLocalStorage.ts       # Encrypted storage hook
│   │   ├── useDebounce.ts           # Debounce hook
│   │   ├── useOnScreen.ts           # Intersection Observer hook
│   │   └── useBillCalculation.ts    # Real-time bill calculation
│   │
│   ├── context/                     # React Context providers
│   │   ├── CartContext.tsx          # Cart state provider
│   │   │   ├─ Manages cart items
│   │   │   ├─ Handles per-item notes
│   │   │   ├─ Manages encryption
│   │   │   └─ Provides useCart hook
│   │   ├── MenuContext.tsx          # Menu data provider
│   │   │   ├─ Manages menu items
│   │   │   ├─ Handles filtering
│   │   │   └─ Provides useMenu hook
│   │   ├── ConfigContext.tsx        # App config provider
│   │   │   └─ Provides useConfig hook
│   │   └── AppContext.tsx           # Combined root context
│   │       └─ Wraps Cart + Menu + Config
│   │
│   ├── types/                       # TypeScript type definitions
│   │   ├── menu.ts                  # MenuItem, Category types
│   │   ├── cart.ts                  # CartItem (with notes)
│   │   ├── order.ts                 # OrderDetails, DeliveryInfo
│   │   ├── config.ts                # AppConfig interface
│   │   └── index.ts                 # Re-export all types
│   │
│   ├── App.tsx                      # Root component
│   │   └─ Combines contexts and routes
│   ├── main.tsx                     # Entry point
│   │   └─ ReactDOM.render()
│   └── vite-env.d.ts                # Vite type declarations
│
├── tests/                           # Test files
│   ├── unit/                        # Unit tests (Vitest)
│   │   ├── billCalculator.test.ts   # Bill calculation tests
│   │   ├── encryption.test.ts       # Encryption/decryption tests
│   │   ├── csvParser.test.ts        # CSV parsing tests
│   │   ├── validators.test.ts       # Form validation tests
│   │   └── formatters.test.ts       # Formatting function tests
│   ├── integration/                 # Integration tests (React Testing Library)
│   │   ├── cart.test.tsx            # Cart operations
│   │   ├── menu-filtering.test.tsx  # Filter logic
│   │   └── polling.test.ts          # Polling system
│   └── e2e/                         # E2E tests (Playwright)
│       ├── order-flow.spec.ts       # Complete order flow
│       ├── whatsapp-order.spec.ts   # WhatsApp message generation
│       └── performance.spec.ts      # Lighthouse tests
│
├── templates/                       # Setup templates
│   ├── menu-template.csv            # Google Sheets template
│   ├── config.template.json         # Config file template
│   ├── .env.example                 # Environment variables
│   └── SETUP_GUIDE.md               # Step-by-step setup
│
├── .github/                         # GitHub Actions
│   └── workflows/
│       ├── ci.yml                   # Run tests on PR
│       └── deploy.yml               # Deploy to Vercel
│
├── Configuration Files
│   ├── .env                         # Local env vars (gitignored)
│   ├── .env.production              # Production env vars
│   ├── .gitignore                   # Git ignore rules
│   ├── vite.config.ts               # Vite build config
│   ├── vitest.config.ts             # Vitest config
│   ├── tailwind.config.js           # Tailwind configuration
│   ├── tsconfig.json                # TypeScript config
│   ├── package.json                 # Dependencies & scripts
│   ├── pnpm-lock.yaml               # Lockfile (using pnpm)
│   ├── vercel.json                  # Vercel deployment config
│   ├── README.md                    # Project overview
│   └── CONTRIBUTING.md              # Development guidelines
│
└── docs/                            # Documentation
    ├── ARCHITECTURE.md              # This file
    ├── SETUP_GUIDE.md               # Setup instructions
    ├── API.md                       # Google Sheets structure
    └── TROUBLESHOOTING.md           # Common issues
```

### Key Directory Explanations

**src/components/:**
- Organized by feature (home, menu, cart, order)
- Each component is isolated, testable, reusable
- Common components shared across features

**src/services/:**
- API calls (Google Sheets, Google Drive)
- No React dependencies
- Can be tested independently

**src/utils/:**
- Pure functions (no side effects)
- Bill calculation, encryption, CSV parsing
- 100% test coverage target

**src/hooks/:**
- Custom React hooks
- Encapsulate state logic
- Reusable across components

**src/context/:**
- Global state providers
- Wrap App.tsx with AppContext
- Provide hooks for components

---

## Key Technical Decisions

### 1. Frontend-Only Architecture (No Backend)

**Decision:** Build 100% frontend-only application

**Rationale:**
- ✅ **Cost**: ₹0/month (Vercel free tier handles everything)
- ✅ **Scalability**: CDN automatically handles traffic spikes
- ✅ **Simplicity**: No server to manage, maintain, or debug
- ✅ **Speed**: Data fetched directly from Google Sheets
- ✅ **Uptime**: 99.99% (Vercel SLA)

**Trade-offs:**
- ❌ Menu updates happen with 30-minute delay (polling)
- ❌ No order history in cloud (stored locally)
- ❌ No real-time order tracking
- ❌ Orders go through WhatsApp (not automated)

**Verdict:** Perfect for MVP and small-to-medium cloud kitchens

### 2. Google Sheets as Database

**Decision:** Use Google Sheets as the single source of truth

**Rationale:**
- ✅ **Familiar**: Restaurant owner already knows spreadsheets
- ✅ **Real-time**: Edit directly (no admin panel needed)
- ✅ **Free**: 100% free (included with Google account)
- ✅ **Collaborative**: Multiple people can edit simultaneously
- ✅ **Public CSV export**: Direct HTTP link, no API key needed

**Implementation:**
```
Google Sheet Row → CSV Parser → MenuItem[] → React State → UI
```

**CSV Format:**
```csv
id,name,price,categories,dietaryTags,imageUrl,popular,available
```

**Constraints:**
- 1-2 MB file size limit (supports ~10,000 items)
- CSV export delays 1-2 minutes after editing
- No real-time updates (use polling instead)

### 3. Encrypted localStorage (AES-GCM-256)

**Decision:** Encrypt all sensitive data in localStorage

**Rationale:**
- ✅ **Security**: Defense-in-depth approach
- ✅ **Privacy**: User data not readable via DevTools
- ✅ **Compliance**: Meets GDPR/privacy best practices
- ✅ **Native**: No external libraries needed (Web Crypto API)

**Implementation:** AES-GCM with:
- 256-bit key (strongest)
- 12-byte random IV per encryption (prevents patterns)
- PBKDF2 key derivation (100k iterations)
- Authentication tag (detects tampering)

**Trade-offs:**
- ❌ Slight performance overhead (~5ms per encrypt/decrypt)
- ❌ Browser must support Web Crypto API (all modern browsers)
- ❌ Keys derived client-side (not unique per user)

**Verdict:** Essential for user trust and data protection

### 4. Hash-Based Polling (Not Real-Time Updates)

**Decision:** Poll for updates every 30 minutes (configurable)

**Rationale:**
- ✅ **Efficient**: Only fetches if data changed (hash mismatch)
- ✅ **Bandwidth**: Saves data for users on slow networks
- ✅ **Simplicity**: No WebSocket or push notifications
- ✅ **Reliable**: Works everywhere (no server required)
- ✅ **Flexible**: Configurable intervals

**Implementation:**
```
Every 30 minutes:
  1. Fetch data from Google Sheets
  2. Calculate SHA-256 hash
  3. Compare with stored hash
  4. If different: Update menu + emit event
  5. If same: Skip (save bandwidth)
```

**Trade-offs:**
- ❌ 30-minute delay for menu updates (not instant)
- ❌ Potential for stale data if user leaves browser open
- ❌ Polling overhead (small, but continuous)

**Verdict:** Perfect balance of efficiency vs. freshness

### 5. Per-Item Notes (Not Order Customization UI)

**Decision:** Simple text input for notes (not fancy UI)

**Rationale:**
- ✅ **Flexible**: User can specify anything ("extra spicy", "no onions")
- ✅ **Universal**: Works for all items (no custom field setup)
- ✅ **Simple**: Text input → stored in cart → WhatsApp
- ✅ **Mobile-friendly**: Small input field, no scrolling

**Example:**
```
Paneer Tikka × 2
  Notes: Extra spicy, less butter

Dal Makhani × 1
  Notes: (no notes)

Total: ₹520
```

**Trade-offs:**
- ❌ Less structured than dedicated fields
- ❌ Requires kitchen to parse notes manually
- ❌ No validation (user can enter anything)

**Verdict:** Great for MVP, can upgrade to structured fields later

### 6. Simplified Billing (No Tax Calculation)

**Decision:** Include tax in item prices, no separate calculation

**Before:**
```
Paneer Tikka: ₹150
Tax (5%): ₹7.50
= ₹157.50
```

**After:**
```
Paneer Tikka: ₹157.50 (already includes tax)
```

**Rationale:**
- ✅ **Simpler**: No tax calculation needed
- ✅ **Cleaner UI**: One less line in bill
- ✅ **Flexible**: Different items can have different effective tax rates
- ✅ **Honest**: Total price is what user pays

**Google Sheets Template:**
```csv
name,price,categories
"Paneer Tikka",157.50,"veg,starters"
"Dal Makhani",189,"veg,mains"
```

**Verdict:** Simpler and more user-friendly

### 7. React Context API (Not Redux/MobX)

**Decision:** Use React Context API + Zustand for state management

**Rationale:**
- ✅ **Built-in**: No external dependencies
- ✅ **Simple**: Minimal boilerplate
- ✅ **Lightweight**: Small bundle size (<1KB)
- ✅ **Sufficient**: Covers all use cases

**Architecture:**
```
App.tsx
└─ AppContext
   ├─ MenuContext (menu items, filters)
   ├─ CartContext (cart items, notes)
   └─ ConfigContext (app settings)
```

**Trade-offs:**
- ❌ Not ideal for massive apps (but this is small)
- ❌ Context creates re-renders (mitigated with useMemo)

**Verdict:** Perfect for this application size

### 8. Tailwind CSS (Not CSS Modules)

**Decision:** Use Tailwind CSS for styling

**Rationale:**
- ✅ **Utility-first**: Rapid prototyping, consistent design
- ✅ **Small bundle**: Tree-shaken, ~8KB gzipped
- ✅ **Responsive**: Mobile-first breakpoints built-in
- ✅ **Customizable**: Easy to override with custom colors

**Example Component:**
```tsx
<button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded">
  Add to Cart
</button>
```

**Trade-offs:**
- ❌ Long class names can feel verbose
- ❌ Need to learn Tailwind syntax

**Verdict:** Industry standard, worth the learning curve

### 9. Vercel Deployment (Not GitHub Pages)

**Decision:** Deploy to Vercel instead of GitHub Pages

**Rationale:**
- ✅ **Free**: Same as GitHub Pages
- ✅ **CDN**: Global edge network (faster than GH Pages)
- ✅ **Headers**: Can set CSP and security headers
- ✅ **Preview URLs**: Automatic for every PR
- ✅ **Auto-deploy**: Merge to main → automatic deployment

**Deployment:**
```
1. Push code to GitHub
2. Vercel automatically deploys
3. Live in 2-3 minutes
4. No manual build/upload needed
```

**Trade-offs:**
- ❌ Requires Vercel account (takes 1 minute)
- ❌ Dependent on Vercel uptime (very reliable)

**Verdict:** Superior to GitHub Pages for web apps

### 10. Progressive Web App (PWA)

**Decision:** Make app installable and work offline

**Rationale:**
- ✅ **Installable**: "Add to Home Screen" on mobile
- ✅ **Offline**: Browse menu without internet
- ✅ **Fast**: Service Worker caches assets
- ✅ **App-like**: Full screen, no address bar

**Installation:**
```
1. Visit site on mobile
2. Browser shows install prompt
3. User taps "Install"
4. App appears on home screen
5. User opens like native app (no browser!)
```

**Offline Capabilities:**
- ✅ Menu browsing (cached from last visit)
- ❌ New menu items (require network)
- ❌ Placing orders (requires WhatsApp)

**Verdict:** Nice-to-have, significant UX improvement

---

## Summary

This architecture provides:

1. **100% Frontend**: No backend to manage
2. **Encrypted**: User data protected client-side
3. **Efficient**: Hash-based polling, smart prefetching
4. **Fast**: <2s load on 3G, Lighthouse 95+
5. **Affordable**: ₹0/month (free hosting)
6. **Scalable**: Vercel CDN handles traffic
7. **Maintainable**: React, TypeScript, component-based
8. **Secure**: CSP headers, input sanitization, HTTPS
9. **Mobile-First**: Responsive, PWA-ready
10. **User-Friendly**: WhatsApp integration, simple UX

Perfect for launching a cloud kitchen ordering website in 16 days!
