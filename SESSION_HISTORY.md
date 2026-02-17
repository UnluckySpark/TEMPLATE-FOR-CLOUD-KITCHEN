# Session History & Context Preservation

**Date:** December 25, 2025
**Project:** Cloud Kitchen Serverless Website
**Status:** Planning Phase - Ready for Development

---

## Session Summary

Initial project planning and architecture documentation for a 100% frontend-only cloud kitchen ordering platform. Established comprehensive technical design, milestone structure, and context preservation documentation.

---

## Key Decisions Made (With Rationale)

### 1. Frontend-Only Architecture (No Backend)
**Why:**
- ₹0/month hosting cost using Vercel free tier
- Eliminates server maintenance complexity
- Google Sheets + Drive provide all data needs
- CDN automatically scales with traffic
- Perfect for MVP and small-to-medium cloud kitchens

**Impact:**
- Menu updates via polling (30 min delay)
- WhatsApp handles order intake (no automation)
- No cloud-based order history
- Simpler deployment and maintenance

### 2. Google Sheets as Database
**Why:**
- Restaurant owner already familiar with spreadsheets
- Real-time editing without admin panel
- Free (included with Google account)
- Collaborative editing support
- Public CSV export without API key

**Structure:**
- Single sheet with all menu items
- Columns: id, name, description, price, categories, dietaryTags, imageUrl, popular, available
- Categories and tags are comma-separated (not separate columns)
- Price includes tax (simplified billing)

### 3. Tax Included in Price (Simplified Billing)
**Why:**
- Cleaner UI (no separate tax line)
- Simpler calculation logic
- More honest pricing (what user pays is what they see)
- Flexible tax rates per item

**Example:**
- Old: Paneer Tikka ₹150 + Tax (5%) ₹7.50 = ₹157.50
- New: Paneer Tikka ₹157.50 (includes tax)

### 4. Hash-Based Polling (Not Real-Time)
**Why:**
- Efficient bandwidth usage (only fetches if data changed)
- No backend required
- Works everywhere (no WebSocket/push)
- Simple to implement and debug

**Schedule:**
- Menu: Every 30 minutes
- Config: Every 15 minutes
- Uses SHA-256 hashes for comparison

### 5. AES-GCM-256 Encryption for Cart Data
**Why:**
- Defense-in-depth security
- User data not readable via DevTools
- Industry best practice
- Native Web Crypto API (no external libs)

**Implementation:**
- 256-bit key with PBKDF2 (100k iterations)
- 12-byte random IV per encryption
- Authentication tag prevents tampering
- Stores in localStorage, encrypted

### 6. React Context API + Zustand (State Management)
**Why:**
- Built into React (no extra dependencies)
- Minimal boilerplate
- Sufficient for app size
- Small bundle footprint (<1KB)

**Structure:**
- AppContext combines: MenuContext, CartContext, ConfigContext
- Per-item notes field in CartContext
- Auto-encryption on cart changes

### 7. Vercel Deployment (Not GitHub Pages)
**Why:**
- Free tier (same as GitHub Pages)
- Global CDN (faster edge locations)
- Can configure security headers (CSP)
- Automatic preview URLs for PRs
- Auto-deploy on merge to main

### 8. WhatsApp Click-to-Chat Integration
**Why:**
- Owner has WhatsApp Business account
- Users familiar with WhatsApp
- No backend order management needed
- Per-item and overall notes support
- Formatted message with bill breakdown

**Format:**
- Per-item notes indented under each item
- Overall special instructions at end
- "Tax included in prices" note in bill
- Delivery details for train/home

### 9. Per-Item Notes (Simple Text Input)
**Why:**
- Flexible (user can specify anything)
- Universal (works for all items)
- Mobile-friendly (small input)
- Encrypted and stored in cart

**Examples:**
- "Less spicy"
- "Extra sauce"
- "No onions"
- "Well-done"

### 10. PWA Support (Optional but Recommended)
**Why:**
- App installable on mobile home screen
- Menu browsable offline
- Better UX with full-screen mode
- Service Worker caching strategy
- Improves perceived performance

---

## User Preferences Stated

1. **Vercel Deployment**: Use Vercel for hosting (free tier)
2. **WhatsApp Click-to-Chat**: Use wa.me links for orders
3. **Encryption**: AES-GCM-256 for cart data
4. **Google Sheets**: Single sheet for menu (not multiple sheets)
5. **Tax in Price**: Prices include tax, no separate line
6. **Mobile-First**: Responsive design starting with mobile
7. **No Authentication**: Public menu, encrypted cart (no login needed)
8. **Performance**: Target Lighthouse 95+ score
9. **Testing**: Comprehensive tests (80%+ coverage)
10. **Documentation**: Complete setup guides and templates

---

## Trade-offs Discussed

### Data Freshness vs. Bandwidth
- **Choice:** 30-minute polling with hash comparison
- **Trade-off:** Menu updates have 30-minute delay, but saves bandwidth

### Encryption Overhead vs. Security
- **Choice:** Encrypt cart data (AES-GCM-256)
- **Trade-off:** ~5ms overhead per encrypt/decrypt, but better security

### Flexibility vs. Simplicity
- **Choice:** Text input notes instead of customization UI
- **Trade-off:** Less structured, requires manual parsing, but more flexible

### Cost vs. Features
- **Choice:** Frontend-only, no real-time order tracking
- **Trade-off:** ₹0/month, but no automated order processing

### Scalability vs. Complexity
- **Choice:** Google Sheets (no backend)
- **Trade-off:** ~10,000 item limit (1-2 MB file), but zero maintenance

---

## Changes from Original Plan

### Additions:
1. **Per-Item Notes**: Added specialNotes field to CartItem
2. **Overall Order Notes**: Added textarea for special instructions
3. **Train Delivery Mode**: Special delivery option for rail passengers
4. **Resync Overlay**: UI notification when menu updates
5. **Image Prefetching**: Hover-triggered prefetch for zero lag
6. **Order History**: Last 10 orders stored and encrypted
7. **PWA Support**: Service Worker + installability

### Simplifications:
1. **No Complex Tax Calculation**: Tax included in prices
2. **No Admin Panel**: Direct Google Sheet editing
3. **No Backend**: Everything frontend-only
4. **No Real-Time Updates**: Hash-based polling instead
5. **No Payment Integration**: Orders via WhatsApp (manual)

### Scope Refinements:
1. **Pagination > Infinite Scroll**: Better mobile UX
2. **Debounced Search**: 300ms instead of every keystroke
3. **Lighthouse 95+ Target**: Specific performance goal
4. **16-Day Timeline**: 12 milestones, 16 days total
5. **Testing Requirements**: 80%+ code coverage

---

## Architecture Highlights

### System Stack
- **Frontend**: React 18 + Vite 5 + TypeScript 5.6
- **Styling**: Tailwind CSS 3.4 + HeadlessUI
- **State**: React Context API + Zustand
- **Encryption**: Web Crypto API (native)
- **Data**: Google Sheets (CSV) + Google Drive (JSON config)
- **Hosting**: Vercel (free tier)
- **Testing**: Vitest + React Testing Library + Playwright

### Performance Targets
- Lighthouse: 95+ (Performance metric)
- Initial Load: <2s on 3G
- Page Navigation: <500ms
- Bundle Size: <50KB gzipped
- Code Coverage: 80%+

### Security Features
- AES-GCM-256 encryption for cart data
- PBKDF2 key derivation (100k iterations)
- Random 12-byte IVs per encryption
- CSP headers configured in Vercel
- Input sanitization for XSS prevention
- HTTPS enforcement (Vercel default)

### Mobile Support
- Responsive design (320px to 1920px)
- Touch-friendly buttons (44px+)
- iOS Safari 14+
- Android Chrome (latest)
- Floating cart button
- Cart drawer (slide-in)
- Mobile navigation menu

---

## 12 Development Milestones

1. **Project Foundation** (Days 1-2): Setup & tooling
2. **Data Layer & Encryption** (Days 3-4): APIs & security
3. **State Management** (Day 5): Context & persistence
4. **Polling System** (Day 6): Auto-updates
5. **Smart Prefetching** (Day 7): Performance
6. **Bill Calculator** (Day 8): Simplified billing
7. **WhatsApp Integration** (Day 9): Order management
8. **UI Components** (Days 10-11): User interface
9. **Performance Optimization** (Day 12): Lighthouse 95+
10. **PWA Setup** (Day 13): Offline & install
11. **Testing & QA** (Days 14-15): Quality assurance
12. **Deployment & Docs** (Day 16): Production launch

---

## File References

**Architecture:** `/ARCHITECTURE.md` (56KB, comprehensive technical design)
**Milestones:** `/MILESTONES.md` (20KB, 12 detailed milestones)
**README:** `/README.md` (23KB, complete project overview)

---

## Next Session Checklist

When resuming work, verify:
- [ ] Read QUICK_START.md for current status
- [ ] Check DEPLOYMENT.md for setup instructions
- [ ] Review current milestone in MILESTONES.md
- [ ] Understand tax-included pricing model
- [ ] Confirm WhatsApp format requirements
- [ ] Verify encryption key setup (VITE_APP_SECRET)
- [ ] Check Google Sheets CSV URL configuration
- [ ] Understand polling hash comparison logic

---

## Important Constants to Remember

- **Menu Polling Interval**: 30 minutes (configurable)
- **Config Polling Interval**: 15 minutes (configurable)
- **PBKDF2 Iterations**: 100,000 (key derivation)
- **IV Size**: 12 bytes (random per encryption)
- **Free Delivery Home**: ₹500+ subtotal
- **Free Delivery Train**: ₹600+ subtotal
- **Pagination**: 10 items per page
- **Search Debounce**: 300ms
- **Order History**: Last 10 orders
- **Cache Duration**: 1 year (Vercel CDN for hashed assets)

---

**Last Updated:** December 25, 2025
**Project Status:** Ready for Milestone 1
**Cost Budget:** ₹0/month
**Timeline:** 16 days (MVP)
