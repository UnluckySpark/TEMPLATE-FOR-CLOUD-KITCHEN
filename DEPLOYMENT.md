# Deployment Guide

**Complete step-by-step deployment instructions**

---

## Table of Contents
1. [Google Sheets Setup](#google-sheets-setup)
2. [Google Drive Config Setup](#google-drive-config-setup)
3. [Vercel Deployment](#vercel-deployment)
4. [Environment Variables](#environment-variables)
5. [Testing Checklist](#testing-checklist)
6. [Post-Deployment Verification](#post-deployment-verification)

---

## Google Sheets Setup

### Step 1: Create Menu Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Click **"Create new spreadsheet"**
3. Name it: `Cloud Kitchen Menu`
4. Add these column headers in Row 1:
   ```
   A: id
   B: name
   C: description
   D: price
   E: categories
   F: dietaryTags
   G: imageUrl
   H: popular
   I: available
   ```

### Step 2: Add Sample Menu Items

Enter at least 5-10 items with real data:

```csv
id,name,description,price,categories,dietaryTags,imageUrl,popular,available
item-001,Paneer Tikka,Cottage cheese marinated in tandoori spices,160,"veg,starters,bestseller","jain,spicy",https://drive.google.com/uc?id=example1,TRUE,TRUE
item-002,Dal Makhani,Creamy black lentils with butter,180,"veg,mains,bestseller","",https://drive.google.com/uc?id=example2,TRUE,TRUE
item-003,Chicken Biryani,Aromatic basmati rice with chicken,250,"nonveg,mains,bestseller","spicy",https://drive.google.com/uc?id=example3,TRUE,TRUE
item-004,Vegetable Samosa,Crispy pastry with potato filling,40,"veg,starters","",https://drive.google.com/uc?id=example4,FALSE,TRUE
item-005,Butter Chicken,Creamy tomato sauce with chicken,200,"nonveg,mains,bestseller","",https://drive.google.com/uc?id=example5,TRUE,TRUE
```

**Important Notes:**
- **id**: Unique identifier (e.g., item-001)
- **categories**: Comma-separated (veg, nonveg, starters, mains, etc.)
- **dietaryTags**: Comma-separated (jain, spicy, gluten-free, etc.)
- **price**: Final price INCLUDING TAX (no separate tax calculation)
- **popular**: TRUE/FALSE (shows on home page if TRUE)
- **available**: TRUE/FALSE (hidden if FALSE)
- **imageUrl**: Direct image URL from Google Drive or CDN

### Step 3: Upload Food Images

For each menu item, you need an image:

1. **Using Google Drive:**
   - Upload image to Google Drive
   - Right-click → Share → "Anyone with the link"
   - Get shareable link: `https://drive.google.com/file/d/FILE_ID/view`
   - Convert to direct download: `https://drive.google.com/uc?id=FILE_ID`

2. **Using Image CDN (Recommended):**
   - Upload to Cloudinary, ImgBB, or similar
   - Get direct URL (ends in .jpg, .png, .webp)
   - Example: `https://images.cdn.com/paneer-tikka.jpg`

3. **Image Requirements:**
   - Format: WebP (best), JPEG, or PNG
   - Size: 300-600px width (will be scaled)
   - File size: <100KB each
   - Aspect ratio: 1:1 square (for menu grid)

### Step 4: Make Sheet Public

1. Click **"Share"** (top-right)
2. Change to **"Anyone with the link can view"**
3. Copy the sheet URL: `https://docs.google.com/spreadsheets/d/SHEET_ID/...`

### Step 5: Get CSV Export URL

Your CSV export URL format:
```
https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv&gid=0
```

**How to find SHEET_ID:**
- Open your sheet
- Look at URL: `https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit`
- Copy the long ID between `/d/` and `/edit`

**Example CSV URL:**
```
https://docs.google.com/spreadsheets/d/1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7/export?format=csv&gid=0
```

---

## Google Drive Config Setup

### Step 1: Create config.json

Create a new file called `config.json` with this structure:

```json
{
  "business": {
    "name": "Tasty Kitchen",
    "phone": "9876543210",
    "whatsappNumber": "+919876543210",
    "email": "contact@tastykitchen.com",
    "description": "Cloud kitchen specializing in Indian cuisine"
  },

  "googleSheetUrl": "https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/export?format=csv&gid=0",

  "pricing": {
    "taxIncluded": true,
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

**Customization Guide:**

| Field | Required | Notes |
|-------|----------|-------|
| business.name | Yes | Your kitchen name |
| business.phone | Yes | Display phone number |
| business.whatsappNumber | Yes | Format: +COUNTRY_CODE + NUMBER (e.g., +919876543210) |
| googleSheetUrl | Yes | CSV export URL from Step 5 above |
| pricing.taxIncluded | Yes | Always TRUE (prices include tax) |
| pricing.currency | Yes | INR for India |
| pricing.minimumOrderValue | Yes | Minimum order (e.g., ₹200) |
| delivery.homeDelivery.charge | Yes | Delivery fee in ₹ |
| delivery.homeDelivery.freeAbove | Yes | Free delivery above this amount (₹500+) |
| platforms.zomato.url | Optional | Your Zomato restaurant link |
| platforms.swiggy.url | Optional | Your Swiggy restaurant link |

### Step 2: Upload to Google Drive

1. Go to [Google Drive](https://drive.google.com)
2. Click **"New"** → **"File upload"**
3. Select your `config.json` file
4. Right-click uploaded file → **"Share"**
5. Change to **"Anyone with the link"**
6. Click **"Share"** to get link

### Step 3: Get Direct Download URL

Your share link looks like:
```
https://drive.google.com/file/d/FILE_ID/view
```

Convert to direct download URL:
```
https://drive.google.com/uc?export=download&id=FILE_ID
```

**Example:**
```
Original: https://drive.google.com/file/d/1abc2def3ghi4jkl5mno6pqr7stu8vwx/view
Download: https://drive.google.com/uc?export=download&id=1abc2def3ghi4jkl5mno6pqr7stu8vwx
```

---

## Vercel Deployment

### Step 1: Prepare Your Code

```bash
# 1. Initialize Git (if not already)
cd cloud-kitchen-website
git init

# 2. Create GitHub repository
# Go to github.com, create new repo (public or private)
# Copy clone URL

# 3. Add remote and push
git remote add origin https://github.com/yourusername/cloud-kitchen-website.git
git branch -M main
git add .
git commit -m "Initial commit: Cloud kitchen website"
git push -u origin main
```

### Step 2: Sign Up for Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click **"Sign up"** (use GitHub account)
3. Authorize Vercel to access your GitHub account

### Step 3: Create Vercel Project

1. Click **"New Project"** (top-right)
2. Select **"Import Git Repository"**
3. Find your `cloud-kitchen-website` repo
4. Click **"Import"**

### Step 4: Configure Build Settings

Vercel should auto-detect:
- **Framework Preset**: Vite
- **Build Command**: `pnpm build` or `npm run build`
- **Output Directory**: `dist`

If not, set manually:
```
Framework: Vite
Build Command: pnpm build
Output Directory: dist
```

### Step 5: Add Environment Variables

1. Go to **"Settings"** → **"Environment Variables"**
2. Add these variables:

```
VITE_CONFIG_URL = https://drive.google.com/uc?export=download&id=YOUR_FILE_ID
VITE_APP_SECRET = your-random-secret-key-minimum-16-chars
```

**Generate secure app secret:**
```bash
# Windows PowerShell
-join ([char[]](48..57) + [char[]](97..122) | Get-Random -Count 32) | clip

# Mac/Linux
openssl rand -base64 24
```

### Step 6: Deploy

1. Click **"Deploy"** (builds automatically)
2. Wait 2-3 minutes for build to complete
3. Once done, you'll see **"Congratulations!"**
4. Your production URL appears (e.g., `cloud-kitchen-xyz.vercel.app`)

---

## Environment Variables

### Local Development (.env)

```bash
# Google Drive config URL (direct download)
VITE_CONFIG_URL=https://drive.google.com/uc?export=download&id=YOUR_FILE_ID

# App secret for encryption key derivation (16+ chars, random)
VITE_APP_SECRET=your-random-secret-key-minimum-16-chars

# Optional: Analytics token
VITE_PLAUSIBLE_DOMAIN=yourdomain.com

# Optional: Sentry error tracking
VITE_SENTRY_DSN=https://your-sentry-key@sentry.io/projectid
```

### Production (Vercel)

Set the same variables in Vercel:
1. Project → Settings → Environment Variables
2. Add all variables
3. They're automatically used on deploy

### Important Security Notes

- **Never commit .env to Git**
- **Use different secrets for dev/prod** (optional but recommended)
- **VITE_APP_SECRET**: Must be 16+ characters, random
- **VITE_CONFIG_URL**: Must be direct download link (not share link)

---

## Testing Checklist

### Pre-Deployment Testing (Local)

```bash
# 1. Start dev server
pnpm dev

# 2. Verify menu loads
# Visit http://localhost:5173
# Check: Menu items appear with images

# 3. Verify cart encryption
# Add item to cart
# Open DevTools → Application → localStorage
# Verify: enc_cart is unreadable (encrypted gibberish)

# 4. Verify per-item notes
# Add item → enter notes → save
# Refresh page
# Verify: Notes persist and are still encrypted

# 5. Verify bill calculation (NO TAX LINE)
# Add ₹450 item → bill should show ₹450
# Verify: NO separate tax line exists

# 6. Verify WhatsApp format
# Click "Order via WhatsApp"
# Verify: Message includes:
#   - Item names with quantities
#   - Per-item notes indented
#   - Total price
#   - "Tax included in prices" note
#   - Delivery details

# 7. Run tests
pnpm test

# 8. Run Lighthouse
# DevTools → Lighthouse → Analyze page load
# Target: 95+ performance score

# 9. Check for console errors
# Open DevTools → Console
# Verify: No red errors
```

### Build Testing

```bash
# 1. Build for production
pnpm build

# 2. Preview production build
pnpm preview

# 3. Visit http://localhost:4173
# Verify: Exact same as dev server
# Verify: No build errors in output

# 4. Check bundle size
# Output should show: Vite build output
# Target: Main JS chunk <50KB gzipped
```

### Deployment Testing

After deploying to Vercel:

```bash
# 1. Visit production URL
# https://your-project.vercel.app

# 2. Verify menu loads (may take 30 seconds first time)

# 3. Test all features:
- [ ] Menu items visible with images
- [ ] Categories filter works
- [ ] Search works (debounced)
- [ ] Add item to cart
- [ ] Cart persists on refresh
- [ ] Per-item notes work
- [ ] Bill calculation correct (no tax line)
- [ ] WhatsApp link opens with formatted message
- [ ] Platform links work (Zomato, Swiggy)
- [ ] Mobile responsive (test on actual phone)

# 4. Check performance
# DevTools → Lighthouse → Analyze page load
# Target: 95+ performance on desktop, 85+ on mobile

# 5. Verify encryption still works
# Add item, check localStorage → enc_cart is encrypted

# 6. Check no errors in console
# DevTools → Console → No red errors
```

---

## Post-Deployment Verification

### Immediate Verification (After Deploy)

| Check | Status | Notes |
|-------|--------|-------|
| URL loads | | Should be instant (<100ms) |
| Menu items visible | | Should load within 2 seconds |
| Cart encryption works | | enc_cart unreadable in localStorage |
| per-item notes persist | | Add note, refresh, verify it's there |
| Bill calculation correct | | No tax line, just subtotal + delivery |
| WhatsApp message formatted | | All items with notes included |
| No console errors | | DevTools → Console → clean |
| Mobile responsive | | Test on phone/tablet |
| Lighthouse score | | 95+ performance target |

### Weekly Verification

- [ ] Menu loads without errors
- [ ] Images load properly (no broken images)
- [ ] Cart persists across sessions
- [ ] WhatsApp orders work
- [ ] No errors in console
- [ ] Performance metrics stable

### Configuration Updates

When you update `config.json`:

1. Edit config.json in Google Drive
2. Don't change FILE_ID (Vercel still points to same URL)
3. Changes take effect immediately (no redeploy needed)

When you update menu items in Google Sheets:

1. Edit Google Sheet directly
2. Changes appear within 30 minutes (polling interval)
3. User sees "Menu updating..." overlay when refreshed

---

## Custom Domain Setup (Optional)

### Domain Registration

1. Register domain at:
   - Namecheap (₹500-800/year)
   - GoDaddy
   - Google Domains

2. Keep DNS provider same (easier setup)

### Connect to Vercel

1. Go to Vercel Project → **Settings** → **Domains**
2. Enter your domain (e.g., `tastykitchen.com`)
3. Follow DNS configuration steps:
   - Nameservers OR
   - CNAME record

4. Wait 24-48 hours for propagation
5. Verify: Visit https://yourdomain.com (with HTTPS!)

### SSL Certificate

- Vercel auto-provisions with Let's Encrypt
- Free HTTPS on all domains
- Auto-renews

---

## Troubleshooting Deployment

### Build Fails

**Error: "Cannot find module"**
```bash
# Solution: Reinstall dependencies
pnpm install
pnpm build
```

**Error: "TypeScript compilation failed"**
```bash
# Solution: Check types
pnpm type-check
# Fix any errors, then rebuild
pnpm build
```

### App Won't Load (404 or Blank Page)

**Solution 1: Check build output**
- Vercel Dashboard → Deployments
- Click failed deployment → Logs
- Look for error messages

**Solution 2: Check environment variables**
- Settings → Environment Variables
- Verify VITE_CONFIG_URL is correct
- Verify VITE_APP_SECRET exists

**Solution 3: Redeploy**
- Go to Deployments
- Click "..." on latest → Redeploy

### Menu Not Loading

**Error: "Failed to fetch menu"**
- Check VITE_CONFIG_URL in Vercel
- Verify Google Sheet is public
- Check CSV URL is correct
- Try CSV URL in browser (should download)

**Error: "Invalid config JSON"**
- Check config.json syntax (JSON lint tool)
- Verify all required fields present
- Verify GoogleSheetUrl is CSV export (not sheet link)

### Images Not Showing

**Solution:**
- Check imageUrl in Google Sheet
- Verify it's a direct download URL
- Test URL in browser (should show image)
- Ensure image is public (Google Drive or CDN)

### Cart Data Disappearing

**Not encrypted:**
- Check VITE_APP_SECRET in .env and Vercel
- Verify app secret is 16+ characters
- Restart dev server after changing .env

**Clearing on refresh:**
- Check localStorage enabled in browser
- No private/incognito mode
- Check console for encryption errors

### WhatsApp Link Not Working

**Error: "Couldn't find WhatsApp"**
- On mobile: Install WhatsApp first
- Check whatsappNumber in config.json
- Format should be: +COUNTRYCODE + NUMBER

**Message not pre-filled:**
- Check URL encoding in whatsappFormatter
- Verify special characters encoded properly
- Test with simple message first

---

## Monitoring & Maintenance

### Regular Checks

Daily:
- [ ] Website loads without errors
- [ ] Menu items visible
- [ ] No console errors

Weekly:
- [ ] Performance metrics stable (Vercel Analytics)
- [ ] No increase in error rate (Sentry if configured)
- [ ] Images loading properly
- [ ] Cart functionality working

Monthly:
- [ ] Check Vercel bandwidth usage (free tier: 100GB)
- [ ] Review analytics (Plausible if configured)
- [ ] Update dependencies: `pnpm update`
- [ ] Run security audit: `pnpm audit`

### Log Monitoring

Enable in Vercel:
- Project → Settings → Analytics (Vercel)
- Monitor page load times
- Monitor error rates

Optional:
- Sentry (error tracking)
- Plausible (privacy-friendly analytics)

---

## Rollback Procedure

If something breaks in production:

1. Go to Vercel Dashboard
2. Click **Deployments**
3. Find last working deployment
4. Click "..." → **Promote to Production**
5. Wait 2-3 minutes for redeploy

---

## Security Checklist

- [ ] `.env` file in `.gitignore`
- [ ] No hardcoded secrets in code
- [ ] VITE_APP_SECRET is random and 16+ chars
- [ ] VITE_CONFIG_URL uses direct download link
- [ ] CSP headers configured in `vercel.json`
- [ ] HTTPS enforced (Vercel default)
- [ ] Google Sheet and Drive config are public
- [ ] No sensitive data in config.json

---

**Status:** Ready for deployment
**Estimated Time:** 30 minutes (one-time setup)
**Ongoing Maintenance:** Minimal (update Google Sheet, everything else auto-deploys)
