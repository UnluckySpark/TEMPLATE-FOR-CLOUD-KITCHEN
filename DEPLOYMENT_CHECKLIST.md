# Deployment Checklist

Complete pre-flight checklist before deploying your Cloud Kitchen website to production.

---

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Vercel Deployment Steps](#vercel-deployment-steps)
3. [Post-Deployment Verification](#post-deployment-verification)
4. [Performance Benchmarks](#performance-benchmarks)
5. [Rollback Procedure](#rollback-procedure)
6. [Troubleshooting](#troubleshooting)

---

## Pre-Deployment Checklist

### 1. Code Quality Checks

Run all quality checks before deployment:

```bash
# Run complete check suite (typecheck, lint, format, test, build)
pnpm check-all
```

**Expected output:**
```
✓ TypeScript compilation successful (0 errors)
✓ ESLint: No errors found
✓ Prettier: All files formatted correctly
✓ Tests: 22 passed (22)
✓ Build: dist/ created successfully
```

**If any checks fail:**
- Fix TypeScript errors before proceeding
- Run `pnpm lint:fix` for auto-fixable issues
- Run `pnpm format` to fix formatting
- Fix failing tests (do NOT skip tests!)

---

### 2. Environment Variables

Verify all required environment variables are set:

**Development (.env):**
```bash
# Check if .env file exists
ls .env

# Verify contents (should have both variables)
cat .env
```

Required variables:
- `VITE_CONFIG_URL` - Google Drive config JSON URL
- `VITE_APP_SECRET` - Random 32+ character string for encryption

**Production (.env.production):**
```bash
# Create production env file if not exists
cp .env .env.production

# Update with production URLs (if different from dev)
# Edit .env.production manually
```

**Vercel Environment Variables:**
You will set these in Vercel dashboard during deployment:
- [ ] `VITE_CONFIG_URL` (production Google Drive URL)
- [ ] `VITE_APP_SECRET` (same as local, for consistency)

---

### 3. Google Sheets Setup

Verify your production Google Sheet is ready:

- [ ] **Sheet created** with all menu items
- [ ] **Public sharing enabled** ("Anyone with the link can view")
- [ ] **CSV export URL tested** (visit URL in browser, should download CSV)
- [ ] **At least 10-20 items** populated with real data
- [ ] **All required columns present:**
  - id, name, description, price
  - categories (comma-separated)
  - dietaryTags (comma-separated or empty)
  - imageUrl, popular, available
- [ ] **Prices are final** (tax included!)
- [ ] **Images accessible** (test 2-3 imageUrl links in browser)

**CSV URL format:**
```
https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv&gid=0
```

**Quick test:**
```bash
# Download CSV and verify structure
curl "YOUR_CSV_URL" > test-menu.csv
cat test-menu.csv | head -5
```

Expected output: Header row + 4 data rows with all columns.

---

### 4. Google Drive Config Setup

Verify your production config.json is ready:

- [ ] **config.json created** (based on templates/config.template.json)
- [ ] **All fields updated** with your business details:
  - Business name, tagline, WhatsApp number
  - Google Sheets CSV URL (from step 3)
  - Delivery charges and thresholds
  - Platform URLs (Zomato, Swiggy, Rail Restro)
  - Polling intervals (menu: 30, config: 15)
- [ ] **Uploaded to Google Drive**
- [ ] **Public sharing enabled** ("Anyone with the link can view")
- [ ] **Direct download URL created**

**Direct download URL format:**
```
https://drive.google.com/uc?export=download&id=FILE_ID
```

**Quick test:**
```bash
# Download config and verify JSON structure
curl "YOUR_CONFIG_URL" > test-config.json
cat test-config.json | jq .
```

Expected output: Valid JSON with all config fields.

---

### 5. Git Repository

Ensure code is committed and pushed:

```bash
# Check git status
git status

# Should show: "nothing to commit, working tree clean"
# If uncommitted changes, commit them:
git add .
git commit -m "chore: final pre-deployment checks"
git push origin main
```

- [ ] All changes committed
- [ ] Pushed to GitHub main branch
- [ ] No uncommitted files (except .env, node_modules)
- [ ] .gitignore properly configured

---

### 6. Build Verification

Test production build locally:

```bash
# Clean previous builds
pnpm clean

# Build for production
pnpm build

# Preview production build
pnpm preview
```

**Expected output:**
```
vite v7.2.4 building for production...
✓ built in 3.5s
dist/index.html                   0.50 kB │ gzip:   0.30 kB
dist/assets/index-[hash].css     32.54 kB │ gzip:   5.91 kB
dist/assets/index-[hash].js     276.87 kB │ gzip:  89.42 kB

Preview server running at http://localhost:4173
```

**Manual tests on localhost:4173:**
- [ ] Homepage loads correctly
- [ ] Menu page shows items from Google Sheets
- [ ] Cart functionality works (add, remove, notes)
- [ ] Bill calculation correct (no tax line!)
- [ ] WhatsApp link generates correctly
- [ ] Platform redirects work
- [ ] PWA install prompt appears (after 30 seconds)
- [ ] No console errors

---

### 7. Test Data Verification

Verify critical business logic with real data:

```bash
# Run specific critical tests
pnpm test:run billCalculator.test.ts
```

**Expected output:**
```
✓ src/tests/billCalculator.test.ts (22 tests) 1.16s
   ✓ calculateBill > Subtotal Calculation (4)
   ✓ calculateBill > Home Delivery Charges (3)
   ✓ calculateBill > Train Delivery Charges (3)
   ✓ calculateBill > Tax-Inclusive Pricing (CRITICAL) (2)
   ✓ calculateBill > Minimum Order Value (3)
   ✓ calculateBill > Edge Cases (2)
   ✓ formatCurrency (5)

Test Files  1 passed (1)
     Tests  22 passed (22)
```

- [ ] All 22 bill calculator tests passing
- [ ] Tax-inclusive tests passing (CRITICAL!)
- [ ] Delivery charge thresholds match your config

---

### 8. Security Verification

Verify security measures are in place:

**localStorage Encryption:**
```bash
# Run encryption tests
pnpm test:run encryption
```

- [ ] Encryption tests passing
- [ ] Cart data encrypted in localStorage (check DevTools)

**Content Security Policy:**
```bash
# Verify vercel.json has CSP headers
cat vercel.json | grep "Content-Security-Policy"
```

Expected: CSP header configured with allowed sources.

**Dependencies:**
```bash
# Check for known vulnerabilities
pnpm audit

# If vulnerabilities found:
pnpm audit fix
```

- [ ] No high/critical vulnerabilities
- [ ] All dependencies up to date

---

## Vercel Deployment Steps

### Step 1: Create Vercel Account

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub account (recommended for auto-deploy)
3. Verify email address

---

### Step 2: Import GitHub Repository

1. Click **"New Project"**
2. Select **"Import Git Repository"**
3. Authorize Vercel to access your GitHub account
4. Select your cloud kitchen repository
5. Click **"Import"**

---

### Step 3: Configure Project Settings

**Framework Preset:**
- Select: **Vite**

**Build & Development Settings:**
- Build Command: `pnpm build`
- Output Directory: `dist`
- Install Command: `pnpm install`
- Development Command: `pnpm dev`

**Root Directory:**
- Leave as `.` (root)

---

### Step 4: Add Environment Variables

Click **"Environment Variables"** section:

1. **VITE_CONFIG_URL:**
   - Value: `https://drive.google.com/uc?export=download&id=YOUR_FILE_ID`
   - Environments: Production, Preview, Development

2. **VITE_APP_SECRET:**
   - Value: Your 32+ character random string (same as local .env)
   - Environments: Production, Preview, Development

**IMPORTANT:** Do NOT expose secrets publicly! Never commit .env files to Git.

---

### Step 5: Deploy

1. Click **"Deploy"**
2. Wait 2-4 minutes for build to complete
3. Monitor build logs for errors

**Expected build log output:**
```
[14:23:45] Installing dependencies...
[14:24:10] Running build command: pnpm build
[14:24:15] vite v7.2.4 building for production...
[14:24:18] ✓ built in 3.5s
[14:24:18] Build Completed
[14:24:20] Deployment Ready
```

4. Once complete, click **"Visit"** to see your live site

**Production URL format:**
```
https://your-project-name.vercel.app
```

---

### Step 6: Configure Custom Domain (Optional)

**If you purchased a domain:**

1. Go to Project Settings → Domains
2. Click **"Add Domain"**
3. Enter your domain (e.g., `tastykitchen.com`)
4. Follow Vercel's DNS configuration instructions:
   - Add A record: `76.76.21.21`
   - Add CNAME record: `cname.vercel-dns.com`
5. Wait 24-48 hours for DNS propagation
6. Verify HTTPS certificate issued (automatic)

**If using Namecheap:**
- Advanced DNS → Add New Record
- Type: A Record, Host: @, Value: 76.76.21.21
- Type: CNAME, Host: www, Value: cname.vercel-dns.com

---

## Post-Deployment Verification

### 1. Functional Testing

Visit your production URL and verify:

**Homepage:**
- [ ] Hero section loads
- [ ] Popular items display (from Google Sheets)
- [ ] Category links work
- [ ] Platform cards visible (Zomato, Swiggy, Rail Restro)
- [ ] Header and footer render correctly

**Menu Page:**
- [ ] All menu items load from Google Sheets
- [ ] Category filters work (veg, nonveg, etc.)
- [ ] Dietary tag filters work (jain, spicy, etc.)
- [ ] Search bar filters items
- [ ] Pagination works (10 items per page)
- [ ] Images lazy load (check Network tab)
- [ ] "Add to Cart" button works

**Cart Page:**
- [ ] Items appear in cart
- [ ] Per-item notes input works
- [ ] Quantity +/- buttons work
- [ ] Bill calculation correct:
  - Subtotal = sum of (price × quantity)
  - Delivery charge applies correctly
  - Free delivery at threshold works
  - **NO separate tax line** (tax included!)
  - Total = subtotal + delivery
- [ ] Overall order notes textarea works
- [ ] Home delivery form works (address field)
- [ ] Train delivery form works (train#, seat, coach)

**WhatsApp Order:**
- [ ] Fill order form completely
- [ ] Click "Order via WhatsApp"
- [ ] WhatsApp opens in new tab
- [ ] Message format correct:
  - Customer details present
  - All cart items listed
  - Per-item notes included
  - Bill breakdown shown
  - Delivery details included
  - Overall order notes at bottom
- [ ] WhatsApp number correct (yours!)

**Platform Redirects:**
- [ ] Click Zomato card → opens Zomato URL
- [ ] Click Swiggy card → opens Swiggy URL
- [ ] Click Rail Restro card → opens Rail Restro URL

---

### 2. Mobile Testing

**Test on real mobile device:**

1. Open production URL on your phone
2. Verify mobile responsiveness:
   - [ ] Hamburger menu works
   - [ ] Touch targets large enough (44px+)
   - [ ] Cart drawer slides in smoothly
   - [ ] Floating cart button visible
   - [ ] Forms easy to fill on mobile
   - [ ] WhatsApp link opens WhatsApp app (not browser)
   - [ ] Smooth scrolling
   - [ ] No horizontal scroll

**Test on different devices (if possible):**
- [ ] iPhone (Safari)
- [ ] Android (Chrome)
- [ ] Tablet (iPad/Android)

---

### 3. PWA Testing

**Install Prompt:**
- [ ] Wait 30 seconds on site
- [ ] PWA install prompt appears at bottom
- [ ] Click "Install" → app installs
- [ ] Open installed app → works standalone
- [ ] App icon visible on home screen

**Offline Mode:**
- [ ] Turn off WiFi on your device
- [ ] Open PWA app (or reload browser)
- [ ] Menu still browsable (cached)
- [ ] Offline page appears if needed
- [ ] "Retry" button works when back online

**Service Worker:**
- [ ] Open DevTools → Application → Service Workers
- [ ] Verify service worker registered
- [ ] Check Cache Storage → see precached files

---

### 4. Performance Testing

**Lighthouse Audit (Chrome DevTools):**

1. Open production URL in Chrome
2. F12 → Lighthouse tab
3. Select:
   - Device: Mobile
   - Categories: Performance, Accessibility, Best Practices, SEO
   - Mode: Navigation
4. Click **"Analyze page load"**

**Target Scores:**
- ✅ Performance: **95+**
- ✅ Accessibility: **90+**
- ✅ Best Practices: **95+**
- ✅ SEO: **90+**

**If Performance < 95:**
- Check Opportunities section for improvements
- Common fixes:
  - Optimize images (convert to WebP, compress)
  - Remove unused JavaScript
  - Defer offscreen images

**Core Web Vitals:**
- ✅ LCP (Largest Contentful Paint): < 2.5s
- ✅ FID (First Input Delay): < 100ms
- ✅ CLS (Cumulative Layout Shift): < 0.1

---

### 5. Network Testing

**Throttle to Slow 3G:**

1. DevTools → Network tab
2. Throttling dropdown → Select "Slow 3G"
3. Reload page
4. Verify:
   - [ ] Page loads in < 5 seconds
   - [ ] Images lazy load (don't block page)
   - [ ] Skeleton loaders show while loading
   - [ ] No timeout errors

---

### 6. Data Sync Testing

**Menu Polling:**

1. Edit your Google Sheet (change a price)
2. Wait 30 minutes (or reduce polling interval in config for testing)
3. Verify:
   - [ ] Menu auto-updates on site
   - [ ] "Menu updating..." overlay appears
   - [ ] Success message shows
   - [ ] New price displayed

**Config Polling:**

1. Edit config.json on Google Drive (change delivery charge)
2. Wait 15 minutes
3. Verify:
   - [ ] Config updates automatically
   - [ ] New delivery charge applies in cart

---

### 7. Security Testing

**localStorage Encryption:**

1. Add items to cart
2. Open DevTools → Application → Local Storage
3. Find key: `enc_cart`
4. Verify:
   - [ ] Value is gibberish (encrypted)
   - [ ] Does NOT contain item names
   - [ ] Does NOT contain notes

**CSP Headers:**

1. Open DevTools → Network tab
2. Select main document request
3. Check Response Headers
4. Verify:
   - [ ] `Content-Security-Policy` header present
   - [ ] Allows Google Sheets, Google Drive, WhatsApp

**Input Sanitization:**

1. Try entering XSS payloads in forms:
   - `<script>alert('XSS')</script>`
   - `<img src=x onerror=alert('XSS')>`
2. Verify:
   - [ ] No alert() dialogs appear
   - [ ] Input escaped/sanitized

---

### 8. Error Handling

**Test error scenarios:**

**Invalid Google Sheets URL:**
- [ ] Edit config, set invalid CSV URL
- [ ] Reload site
- [ ] Verify error message shown (not blank page)

**Offline mode:**
- [ ] Disconnect internet
- [ ] Try to add item to cart
- [ ] Verify works (localStorage only)

**Image load failure:**
- [ ] Use invalid imageUrl in Google Sheet
- [ ] Verify fallback image/placeholder shows

---

## Performance Benchmarks

Expected production performance metrics:

### Load Times

| Metric | Target | Acceptable |
|--------|--------|------------|
| First Contentful Paint (FCP) | < 1.5s | < 2.0s |
| Largest Contentful Paint (LCP) | < 2.0s | < 2.5s |
| Time to Interactive (TTI) | < 3.0s | < 4.0s |
| Total Blocking Time (TBT) | < 200ms | < 300ms |
| Cumulative Layout Shift (CLS) | < 0.1 | < 0.25 |

### Bundle Sizes

| File | Size | Gzipped |
|------|------|---------|
| Main JS | ~277 kB | ~89 kB |
| Main CSS | ~33 kB | ~6 kB |
| Home chunk | ~9 kB | ~3 kB |
| Menu chunk | ~13 kB | ~4 kB |
| Cart chunk | ~21 kB | ~7 kB |

### Network Usage

| Resource Type | Quantity | Total Size |
|---------------|----------|------------|
| HTML | 1 | < 1 kB |
| CSS | 1 | ~33 kB |
| JavaScript | 5-7 chunks | ~350 kB |
| Images (page 1) | 10 items | < 1 MB |
| Total (initial) | ~20 requests | < 1.5 MB |

---

## Rollback Procedure

If deployment fails or critical bugs found in production:

### Option 1: Instant Rollback (Vercel Dashboard)

1. Go to Vercel Dashboard → Your Project
2. Click **"Deployments"** tab
3. Find previous working deployment
4. Click **"⋯"** → **"Promote to Production"**
5. Confirm rollback
6. Wait 30 seconds for rollback to complete

**Verification:**
- Visit production URL
- Verify previous version is live
- Verify critical functionality works

---

### Option 2: Git Revert + Redeploy

```bash
# Find commit hash of last working version
git log --oneline

# Revert to that commit
git revert HEAD --no-edit

# Or reset to specific commit (destructive!)
git reset --hard <commit-hash>

# Force push to trigger redeploy
git push origin main --force
```

**Vercel auto-deploys on push to main:**
- Wait 2-3 minutes for new deployment
- Verify rollback successful

---

### Option 3: Emergency Config Change

If issue is in Google Drive config (not code):

1. Edit config.json on Google Drive
2. Revert problematic changes
3. Save file
4. Wait 15 minutes for config polling
5. Verify issue resolved

**OR force immediate update:**
- Change config URL in Vercel env vars to previous version
- Redeploy from Vercel dashboard

---

## Troubleshooting

### Issue: Menu Items Not Loading

**Symptoms:**
- Homepage shows "No popular items"
- Menu page empty or shows error

**Diagnosis:**
1. Check browser console for errors
2. Check Network tab for failed requests

**Possible causes:**

**1. Google Sheets CSV URL incorrect:**
```bash
# Test CSV URL directly
curl "YOUR_CSV_URL"

# Should download CSV with data
# If error → check Sheet sharing settings
```

**Fix:**
- Verify Sheet is public ("Anyone with the link")
- Verify CSV URL format: `/export?format=csv&gid=0`
- Update `VITE_CONFIG_URL` in Vercel if needed

**2. CORS error:**
```
Access to fetch at 'https://docs.google.com/...' from origin 'https://yoursite.vercel.app'
has been blocked by CORS policy
```

**Fix:**
- Google Sheets CSV exports allow CORS by default
- Verify URL is exact CSV export URL (not Sheet URL)
- Try fetching with `mode: 'cors'` explicitly

**3. CSV parsing error:**

Check browser console for:
```
Error: CSV parsing failed
```

**Fix:**
- Open CSV URL in browser, check format
- Verify all required columns present
- Check for special characters in data (quotes, commas)
- Ensure consistent column order

---

### Issue: Config Not Loading

**Symptoms:**
- Site shows default config values
- Delivery charges wrong
- Platform links missing

**Diagnosis:**
```bash
# Test config URL directly
curl "YOUR_CONFIG_URL"

# Should download valid JSON
```

**Possible causes:**

**1. Google Drive URL wrong format:**

Wrong (Share URL):
```
https://drive.google.com/file/d/FILE_ID/view
```

Correct (Direct download):
```
https://drive.google.com/uc?export=download&id=FILE_ID
```

**Fix:**
- Convert share URL to direct download URL
- Update `VITE_CONFIG_URL` in Vercel env vars
- Redeploy

**2. Config JSON syntax error:**

**Fix:**
```bash
# Validate JSON syntax
cat config.json | jq .

# If error → fix JSON syntax (missing comma, bracket, etc.)
```

**3. Config not public:**

**Fix:**
- Right-click file in Google Drive
- Share → Change to "Anyone with the link"
- Save

---

### Issue: Cart Not Persisting

**Symptoms:**
- Add items to cart
- Refresh page → cart empty

**Diagnosis:**
1. Open DevTools → Console → look for errors
2. Check Application → Local Storage
3. Look for `enc_cart` key

**Possible causes:**

**1. localStorage disabled (incognito mode):**

**Fix:**
- Use normal browser window (not incognito)
- Or implement fallback to sessionStorage

**2. Encryption failing:**

Check console for:
```
Error: Failed to encrypt cart data
```

**Fix:**
- Verify `VITE_APP_SECRET` env var set
- Check encryption.ts for errors
- Verify Web Crypto API available (HTTPS only!)

**3. localStorage quota exceeded:**

**Fix:**
- Clear old cart data
- Reduce cart size limit
- Implement automatic cleanup of old orders

---

### Issue: WhatsApp Link Not Working

**Symptoms:**
- Click "Order via WhatsApp" → nothing happens
- Opens wrong number
- Message format broken

**Diagnosis:**
1. Check browser console for errors
2. Copy generated WhatsApp URL
3. Paste in browser to inspect

**Possible causes:**

**1. WhatsApp number format wrong:**

Wrong formats:
```
+91-98765-43210
(91) 9876543210
91 9876 543 210
```

Correct format:
```
919876543210
```

**Fix:**
- Update config.json → `business.whatsappNumber`
- Remove spaces, hyphens, parentheses
- Include country code (91 for India)

**2. Message encoding issue:**

**Fix:**
- Check `whatsappFormatter.ts`
- Verify `encodeURIComponent()` used
- Test with special characters (₹, ×, etc.)

**3. Pop-up blocked:**

**Fix:**
- Allow pop-ups for your site in browser
- OR open in same tab with `window.location.href =`

---

### Issue: PWA Not Installing

**Symptoms:**
- No install prompt appears
- Install button doesn't work

**Diagnosis:**
1. Open DevTools → Application → Manifest
2. Check for manifest errors
3. Check Service Worker registration

**Possible causes:**

**1. Not using HTTPS:**

**Fix:**
- PWA requires HTTPS in production
- Vercel provides HTTPS automatically
- Verify site URL uses `https://`

**2. Manifest invalid:**

**Fix:**
```bash
# Check manifest in browser
curl https://yoursite.vercel.app/manifest.json | jq .

# Verify all required fields present:
# - name, short_name, icons, start_url, display
```

**3. Service Worker not registered:**

**Fix:**
- Check `vite.config.ts` → VitePWA plugin configured
- Rebuild project: `pnpm build`
- Check `dist/` for `sw.js` file
- Verify no console errors during SW registration

---

### Issue: Images Not Loading

**Symptoms:**
- Placeholder images show instead of actual food photos
- Broken image icons

**Diagnosis:**
1. Open DevTools → Network tab
2. Filter by Img
3. Find failed requests (red status codes)

**Possible causes:**

**1. Google Drive image URLs wrong format:**

Wrong (requires auth):
```
https://drive.google.com/file/d/FILE_ID/view
```

Correct (direct image):
```
https://drive.google.com/uc?export=view&id=FILE_ID
```

**Fix:**
- Update imageUrl column in Google Sheet
- Use direct image URL format
- Verify images are public

**2. CORS issue:**

**Fix:**
- Use Google Drive direct links (CORS allowed)
- OR upload images to public image host (Imgur, Cloudinary)
- Update CSP headers in vercel.json if needed

**3. Image file too large:**

**Fix:**
- Compress images (< 100 KB recommended)
- Convert to WebP format
- Use image optimization service

---

### Issue: Performance Score Low

**Symptoms:**
- Lighthouse performance < 95
- Slow page load

**Common causes & fixes:**

**1. Unoptimized images:**
- Compress images (TinyPNG, Squoosh)
- Convert to WebP format
- Use responsive images (srcset)
- Implement lazy loading (already done)

**2. Large JavaScript bundle:**
- Check bundle analyzer for large deps
- Remove unused dependencies
- Use dynamic imports for heavy libraries

**3. Render-blocking resources:**
- Inline critical CSS (first 14KB)
- Defer non-critical JavaScript
- Use font-display: swap for fonts

**4. Third-party scripts:**
- Minimize analytics scripts
- Use async/defer for external scripts
- Remove unused tracking codes

---

### Issue: Tests Failing in CI

**Symptoms:**
- Tests pass locally
- Fail in GitHub Actions or Vercel

**Possible causes:**

**1. Missing test environment:**

**Fix:**
```yaml
# .github/workflows/ci.yml
- name: Run tests
  run: |
    pnpm install
    pnpm test:run
  env:
    NODE_ENV: test
```

**2. Different Node.js version:**

**Fix:**
```yaml
# Specify exact Node version
- uses: actions/setup-node@v3
  with:
    node-version: '18.x'
```

**3. Timeout in CI environment:**

**Fix:**
```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    testTimeout: 10000  // Increase timeout for CI
  }
})
```

---

## Emergency Contacts

**If critical issue in production:**

1. **Rollback immediately** (see Rollback Procedure)
2. **Investigate locally** with production data
3. **Fix and test thoroughly**
4. **Redeploy with fix**

**Support Resources:**
- Vercel Support: [vercel.com/support](https://vercel.com/support)
- Vite Docs: [vitejs.dev](https://vitejs.dev)
- React Docs: [react.dev](https://react.dev)
- GitHub Issues: Your repository issues tab

---

## Post-Deployment Success Criteria

Mark deployment successful when ALL verified:

**Functional:**
- ✅ All menu items load from Google Sheets
- ✅ Cart persists across refresh (encrypted)
- ✅ Bill calculates correctly (tax included, no separate line)
- ✅ WhatsApp orders work with correct message format
- ✅ Platform redirects work (Zomato, Swiggy, Rail Restro)
- ✅ Train delivery form works (all fields)
- ✅ Per-item notes and overall order notes work

**Performance:**
- ✅ Lighthouse score 95+ (Performance)
- ✅ LCP < 2.5s, FID < 100ms, CLS < 0.1
- ✅ Page navigation < 500ms
- ✅ Works on slow 3G (< 5s load)

**Mobile:**
- ✅ Responsive on mobile (tested on real device)
- ✅ Touch targets 44px+ (easy to tap)
- ✅ WhatsApp link opens WhatsApp app
- ✅ No horizontal scroll

**PWA:**
- ✅ Install prompt appears (after 30s)
- ✅ App installs successfully
- ✅ Works offline (menu browsable)
- ✅ Service Worker registered

**Security:**
- ✅ Cart data encrypted in localStorage
- ✅ CSP headers configured
- ✅ No console errors or warnings
- ✅ HTTPS enabled (automatic on Vercel)

**Business:**
- ✅ Correct WhatsApp number (yours!)
- ✅ Correct menu items and prices
- ✅ Correct delivery charges
- ✅ Platform links point to your accounts
- ✅ Business name and tagline correct

---

**DEPLOYMENT COMPLETE!** 🎉

Your cloud kitchen website is now live and ready to accept orders.

**Next steps:**
1. Share production URL with friends/family for beta testing
2. Monitor Vercel analytics for traffic
3. Collect user feedback
4. Iterate and improve

**Maintenance:**
- Update menu items by editing Google Sheet (auto-syncs in 30 min)
- Update config by editing Google Drive JSON (auto-syncs in 15 min)
- Monitor Vercel dashboard for errors
- Check analytics weekly

**Cost: ₹0/month** (Vercel free tier)

Good luck with your cloud kitchen! 🍽️
