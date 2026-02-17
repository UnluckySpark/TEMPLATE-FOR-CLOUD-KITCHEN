# Cloud Kitchen Website - Complete Setup Guide

> **Step-by-step instructions to deploy your cloud kitchen website from scratch**
> **Time Required:** 2-3 hours for first-time setup
> **Cost:** ₹0/month (100% free using Google Sheets + Vercel)

---

## 📋 Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Google Sheets Setup](#2-google-sheets-setup-30-minutes)
3. [Google Drive Config Setup](#3-google-drive-config-setup-15-minutes)
4. [Clone & Install](#4-clone--install-10-minutes)
5. [Environment Variables](#5-environment-variables-setup-5-minutes)
6. [Local Testing](#6-local-testing-15-minutes)
7. [Deploy to Vercel](#7-deploy-to-vercel-20-minutes)
8. [Post-Deployment](#8-post-deployment-setup)
9. [Updating Your Website](#9-updating-your-website)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. Prerequisites

### Required Accounts (All Free)
- ✅ **Google Account** (for Sheets & Drive)
- ✅ **GitHub Account** (for code hosting)
- ✅ **Vercel Account** (for website hosting)
- ✅ **WhatsApp Business** (for receiving orders)

### Software to Install
- ✅ **Node.js 18+** - [Download here](https://nodejs.org/)
- ✅ **Git** - [Download here](https://git-scm.com/)
- ✅ **VS Code** (optional but recommended) - [Download here](https://code.visualstudio.com/)

### Check Installations
```bash
# Verify Node.js (should be 18+)
node --version

# Verify Git
git --version

# Install pnpm (faster than npm)
npm install -g pnpm
pnpm --version
```

---

## 2. Google Sheets Setup (30 minutes)

### Step 2.1: Create New Google Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Click **"Blank"** to create new spreadsheet
3. Name it: **"Cloud Kitchen Menu - [Your Kitchen Name]"**

### Step 2.2: Set Up Columns

Create these **exact column headers** in Row 1 (case-sensitive):

| A | B | C | D | E | F | G | H | I |
|---|---|---|---|---|---|---|---|---|
| id | name | description | price | categories | dietaryTags | imageUrl | popular | available |

### Step 2.3: Column Descriptions

| Column | Type | Description | Example |
|--------|------|-------------|---------|
| **id** | Text | Unique identifier (use format: `item-001`) | `item-001` |
| **name** | Text | Dish name | `Paneer Tikka` |
| **description** | Text | Short description (max 100 chars) | `Cottage cheese marinated in tandoori spices` |
| **price** | Number | **Final price INCLUDING tax** | `170` |
| **categories** | Text | Comma-separated (no spaces!) | `veg,starters,bestseller` |
| **dietaryTags** | Text | Comma-separated (optional) | `jain,spicy` |
| **imageUrl** | Text | Direct image URL (Google Drive recommended) | `https://drive.google.com/uc?id=...` |
| **popular** | Boolean | Show on homepage? | `TRUE` or `FALSE` |
| **available** | Boolean | Currently available for order? | `TRUE` or `FALSE` |

### Step 2.4: Category Values

**Primary Category** (first value, required):
- `veg` - Vegetarian items
- `nonveg` - Non-vegetarian items
- `vegan` - Vegan items (no animal products)
- `eggetarian` - Contains eggs

**Sub-Categories** (additional values, optional):
- `starters` - Appetizers
- `mains` - Main courses
- `breads` - Roti, naan, etc.
- `rice` - Biryani, pulao, etc.
- `desserts` - Sweet dishes
- `beverages` - Drinks
- `combos` - Meal combinations
- `bestseller` - Popular items (will show on home)

**Example**: `veg,starters,bestseller` means:
- Vegetarian item
- From starters category
- Marked as bestseller

### Step 2.5: Dietary Tags (Optional)

- `jain` - No onion, no garlic
- `vegan` - No animal products
- `glutenFree` - No gluten
- `nutFree` - No nuts
- `spicy` - Spicy dish (🌶️)
- `mild` - Mild spice level

**Example**: `jain,spicy` means Jain-friendly but spicy

### Step 2.6: Add Sample Data

**Example Row 1** (Vegetarian Starter):
```
item-001 | Paneer Tikka | Cottage cheese marinated in tandoori spices | 170 | veg,starters,bestseller | jain,spicy | https://... | TRUE | TRUE
```

**Example Row 2** (Non-Veg Main):
```
item-002 | Chicken Biryani | Aromatic basmati rice with tender chicken | 250 | nonveg,mains,rice,bestseller | spicy | https://... | TRUE | TRUE
```

**Example Row 3** (Vegan Dessert):
```
item-003 | Vegan Kheer | Rice pudding with almond milk | 120 | vegan,desserts | glutenFree,nutFree | https://... | FALSE | TRUE
```

Add **at least 10-15 items** for a good starting menu.

### Step 2.7: Upload Images to Google Drive

**For each menu item:**

1. **Upload Image:**
   - Go to [Google Drive](https://drive.google.com)
   - Create folder: "Menu Images"
   - Upload your food photos (JPG or PNG, <2MB each)

2. **Get Shareable Link:**
   - Right-click image → "Share"
   - Change to **"Anyone with the link can view"**
   - Click "Copy link"

3. **Convert to Direct URL:**
   - Original: `https://drive.google.com/file/d/FILE_ID/view?usp=sharing`
   - Convert to: `https://drive.google.com/uc?export=view&id=FILE_ID`
   - Paste this in the `imageUrl` column

**Image Requirements:**
- Format: JPG, PNG, or WebP
- Size: Max 2MB (compress if needed)
- Dimensions: Minimum 400x300px, recommended 800x600px
- Aspect ratio: 4:3 or 3:2 works best

### Step 2.8: Make Sheet Public

1. Click **"Share"** button (top right)
2. Change access to **"Anyone with the link can view"**
3. Click **"Copy link"**
4. Save this link for next step

### Step 2.9: Get CSV Export URL

Your sheet URL looks like:
```
https://docs.google.com/spreadsheets/d/1a2b3c4d5e6f7g8h9i0j/edit#gid=0
```

Extract the `SHEET_ID` (between `/d/` and `/edit`):
```
1a2b3c4d5e6f7g8h9i0j
```

Create CSV export URL:
```
https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv&gid=0
```

**IMPORTANT:** Replace `SHEET_ID` with your actual ID!

**Test it:** Open this URL in browser - should download a CSV file.

**Save this URL** - you'll need it for config file!

---

## 3. Google Drive Config Setup (15 minutes)

### Step 3.1: Download Template

Download [config.template.json](./templates/config.template.json) from this repository.

### Step 3.2: Fill in Your Details

Open `config.template.json` and update these values:

```json
{
  "googleSheetUrl": "https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/export?format=csv&gid=0",

  "business": {
    "name": "Your Kitchen Name",
    "tagline": "Delicious food delivered fresh",
    "whatsappNumber": "919876543210",
    "email": "contact@yourkitchen.com",
    "phone": "+91-98765-43210"
  },

  "pricing": {
    "taxIncluded": true,
    "currency": "INR",
    "minimumOrderValue": 200
  },

  "delivery": {
    "homeDelivery": {
      "enabled": true,
      "charge": 40,
      "freeAbove": 500
    },
    "trainDelivery": {
      "enabled": true,
      "charge": 50,
      "freeAbove": 600,
      "note": "Platform fee included"
    }
  },

  "platforms": {
    "zomato": {
      "enabled": false,
      "url": ""
    },
    "swiggy": {
      "enabled": false,
      "url": ""
    },
    "railRestro": {
      "enabled": false,
      "url": ""
    }
  },

  "polling": {
    "menuInterval": 30,
    "configInterval": 15
  },

  "features": {
    "prefetchEnabled": true,
    "pwaEnabled": true,
    "offlineMode": true
  }
}
```

### Step 3.3: Configuration Explanations

**googleSheetUrl:**
- Use CSV export URL from Step 2.9
- MUST end with `/export?format=csv&gid=0`

**business.whatsappNumber:**
- Format: Country code + number (no spaces, dashes, or +)
- India: `919876543210`
- Check format: https://wa.me/YOUR_NUMBER (should open WhatsApp)

**pricing.taxIncluded:**
- **MUST be `true`** (prices in sheet already include tax)
- If `false`, tax will be calculated separately (not recommended)

**pricing.minimumOrderValue:**
- Minimum order amount in ₹
- Orders below this will show warning

**delivery.homeDelivery.charge:**
- Delivery charge for home delivery in ₹

**delivery.homeDelivery.freeAbove:**
- Free delivery if order total >= this value

**delivery.trainDelivery:**
- Same as home delivery but for train passengers
- Usually higher charge due to platform fees

**platforms:**
- If you're on Zomato/Swiggy/Rail Restro, set `enabled: true` and add URL
- Users can then redirect to these platforms
- If not, leave `enabled: false`

**polling.menuInterval:**
- How often to check Google Sheet for changes (in minutes)
- Recommended: 30 (checks every 30 minutes)
- Lower = more frequent checks (may hit quota limits)

**polling.configInterval:**
- How often to check config file for changes
- Recommended: 15 (checks every 15 minutes)

### Step 3.4: Save as `config.json`

Rename `config.template.json` to `config.json`.

### Step 3.5: Upload to Google Drive

1. Go to [Google Drive](https://drive.google.com)
2. Create folder: "Website Config"
3. Upload `config.json` to this folder
4. Right-click `config.json` → **"Share"**
5. Change to **"Anyone with the link can view"**
6. Click **"Copy link"**

### Step 3.6: Get Direct Download URL

Your link looks like:
```
https://drive.google.com/file/d/1x2y3z4a5b6c7d8e9f0/view?usp=sharing
```

Extract `FILE_ID` (between `/d/` and `/view`):
```
1x2y3z4a5b6c7d8e9f0
```

Create direct download URL:
```
https://drive.google.com/uc?export=download&id=FILE_ID
```

**IMPORTANT:** Replace `FILE_ID` with your actual ID!

**Test it:** Open this URL in browser - should download `config.json`.

**Save this URL** - you'll need it for environment variables!

---

## 4. Clone & Install (10 minutes)

### Step 4.1: Fork Repository (Optional)

If you want your own copy:
1. Go to this repository on GitHub
2. Click **"Fork"** (top right)
3. This creates a copy under your GitHub account

### Step 4.2: Clone to Your Computer

```bash
# If you forked, use your username
git clone https://github.com/YOUR_USERNAME/cloud-kitchen-website.git

# Otherwise, clone the original
git clone https://github.com/ORIGINAL_REPO_URL/cloud-kitchen-website.git

# Navigate to folder
cd cloud-kitchen-website
```

### Step 4.3: Install Dependencies

```bash
# Install all dependencies (takes 2-3 minutes)
pnpm install

# Wait for installation to complete...
```

You should see output like:
```
Packages: +XXX
Progress: ...
dependencies:
  + react 18.x.x
  + vite 7.x.x
  + ...
Done in XXs
```

---

## 5. Environment Variables Setup (5 minutes)

### Step 5.1: Copy Example File

```bash
# Copy template to .env
cp templates/.env.example .env
```

### Step 5.2: Edit `.env` File

Open `.env` in VS Code or any text editor:

```bash
# Open in VS Code
code .env

# Or use any text editor
notepad .env  # Windows
nano .env     # Linux/Mac
```

### Step 5.3: Fill in Values

```env
# REQUIRED: Google Drive config URL (from Step 3.6)
VITE_CONFIG_URL=https://drive.google.com/uc?export=download&id=YOUR_FILE_ID

# REQUIRED: Random secret for encryption (min 32 characters)
VITE_APP_SECRET=your-super-secret-random-string-min-32-chars-here
```

### Step 5.4: Generate Random Secret

**Option 1: Online Generator**
- Visit: https://www.random.org/strings/
- Length: 32
- Characters: Alphanumeric
- Click "Get Strings"
- Copy result

**Option 2: Command Line**
```bash
# Linux/Mac
openssl rand -base64 32

# Windows PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

**Option 3: Manual**
```
Type 32+ random characters (letters, numbers, symbols):
Example: kJ8#mN2pQ5!xR9vT3&zL6hF1yC4wB7eA0
```

### Step 5.5: Verify `.env`

Your `.env` should look like:
```env
VITE_CONFIG_URL=https://drive.google.com/uc?export=download&id=1x2y3z4a5b6c7d8e9f0
VITE_APP_SECRET=kJ8mN2pQ5xR9vT3zL6hF1yC4wB7eA0randomstring123
```

**IMPORTANT:** Never commit `.env` to Git (already in `.gitignore`)

---

## 6. Local Testing (15 minutes)

### Step 6.1: Start Development Server

```bash
pnpm dev
```

You should see:
```
VITE v7.x.x  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

### Step 6.2: Open in Browser

1. Open **Google Chrome** (recommended for testing)
2. Go to: http://localhost:5173
3. You should see your homepage!

### Step 6.3: Test Checklist

Go through this checklist:

- [ ] **Homepage loads** - See hero section, popular items
- [ ] **Menu page works** - Click "View Menu" → see all items
- [ ] **Images load** - All food images display correctly
- [ ] **Filters work** - Try clicking "Veg", "Non-Veg", etc.
- [ ] **Search works** - Type dish name, see results
- [ ] **Add to cart** - Click "Add to Cart" on any item
- [ ] **Cart persists** - Refresh page → cart items still there
- [ ] **Cart badge updates** - Shows correct item count
- [ ] **Bill calculates** - Subtotal + delivery = total (NO separate tax line!)
- [ ] **Per-item notes** - Add special notes to cart items
- [ ] **Order form** - Fill in name, phone, address
- [ ] **WhatsApp button** - Click "Order via WhatsApp"
- [ ] **WhatsApp opens** - Message formatted correctly

### Step 6.4: Check Browser Console

1. Press **F12** to open DevTools
2. Go to **Console** tab
3. Should see NO red errors
4. May see warnings (OK, not critical)

### Step 6.5: Check localStorage Encryption

1. In DevTools, go to **Application** tab
2. Expand **Local Storage** → `http://localhost:5173`
3. Find `enc_cart` key
4. Value should be gibberish (encrypted!) like: `aGVsbG8gd29ybGQ=...`
5. Should NOT be readable JSON

✅ **If encrypted, security is working!**

### Step 6.6: Test Menu Updates

1. Open Google Sheets in another tab
2. Change a price (e.g., `170` → `180`)
3. Wait 30 minutes OR restart dev server
4. Price should update on website
5. You should see "Menu updating..." notification

### Step 6.7: Test Mobile View

1. In Chrome, press **F12**
2. Click **Toggle Device Toolbar** (phone icon)
3. Select "iPhone 12 Pro" or "Galaxy S21"
4. Website should look good on mobile
5. Test all features again

### Step 6.8: Stop Server

When done testing:
```bash
# Press Ctrl+C in terminal
# Or close terminal window
```

---

## 7. Deploy to Vercel (20 minutes)

### Step 7.1: Push to GitHub

```bash
# Check what's changed
git status

# Add all files
git add .

# Commit with message
git commit -m "Initial setup - ready for deployment"

# Push to GitHub
git push origin main
```

If you get errors about remote repository:
```bash
# Set remote (if not already set)
git remote add origin https://github.com/YOUR_USERNAME/cloud-kitchen-website.git

# Push again
git push -u origin main
```

### Step 7.2: Sign Up for Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click **"Sign Up"**
3. Choose **"Continue with GitHub"**
4. Authorize Vercel to access your GitHub

### Step 7.3: Import Project

1. Click **"Add New..."** → **"Project"**
2. Find your repository in the list
3. Click **"Import"**

### Step 7.4: Configure Build Settings

Vercel should auto-detect Vite. Verify these settings:

```
Framework Preset: Vite
Build Command: pnpm build
Output Directory: dist
Install Command: pnpm install
Node Version: 18.x (or latest LTS)
```

**If not auto-detected, set manually.**

### Step 7.5: Add Environment Variables

In the **"Environment Variables"** section:

1. Click **"Add Environment Variable"**
2. Add **VITE_CONFIG_URL**:
   - Name: `VITE_CONFIG_URL`
   - Value: `https://drive.google.com/uc?export=download&id=YOUR_FILE_ID`
   - Environments: Production, Preview, Development (all checked)
3. Click **"Add"**
4. Add **VITE_APP_SECRET**:
   - Name: `VITE_APP_SECRET`
   - Value: Your random secret (same as local `.env`)
   - Environments: Production (only)
5. Click **"Add"**

### Step 7.6: Deploy!

1. Click **"Deploy"**
2. Wait 2-3 minutes for build to complete
3. Watch build logs (optional, see progress)
4. Look for **"Build Completed"** message

### Step 7.7: Visit Your Website

1. Vercel shows **"Congratulations!"** screen
2. Click **"Visit"** or copy the URL
3. Your URL will be: `https://your-project-name.vercel.app`
4. Open in new tab → **Your website is live!**

### Step 7.8: Test Production Website

Go through the same checklist as Step 6.3, but on your live URL:

- [ ] Homepage loads
- [ ] Menu displays all items
- [ ] Images load from Google Drive
- [ ] Filters and search work
- [ ] Cart works and persists
- [ ] WhatsApp order works
- [ ] Platform redirects work (if enabled)

### Step 7.9: Check Performance

1. Open website in Chrome
2. Press **F12** → **Lighthouse** tab
3. Click **"Analyze page load"**
4. Wait for report
5. **Target scores:**
   - Performance: 95+
   - Accessibility: 90+
   - Best Practices: 95+
   - SEO: 90+

If scores are low, see [Troubleshooting](#10-troubleshooting).

---

## 8. Post-Deployment Setup

### Step 8.1: Configure Custom Domain (Optional)

**If you want `yourkitchen.com` instead of `your-project.vercel.app`:**

1. **Buy Domain:**
   - Namecheap, GoDaddy, or Google Domains (~₹500-1000/year)
   - Choose a short, memorable name

2. **Add to Vercel:**
   - In Vercel dashboard: Settings → Domains
   - Click **"Add Domain"**
   - Enter your domain: `yourkitchen.com`
   - Click **"Add"**

3. **Update DNS Records:**
   - Go to your domain registrar (Namecheap, GoDaddy, etc.)
   - Find "DNS Management" or "Nameservers"
   - Add these records (Vercel provides exact values):
     ```
     Type: A
     Name: @
     Value: 76.76.21.21 (Vercel's IP)

     Type: CNAME
     Name: www
     Value: cname.vercel-dns.com
     ```

4. **Wait for Propagation:**
   - Takes 24-48 hours
   - Check status: https://www.whatsmydns.net/
   - Enter your domain, check if it points to Vercel

5. **Enable HTTPS:**
   - Vercel automatically provisions SSL certificate
   - Your site will be accessible via `https://yourkitchen.com`

### Step 8.2: Set Up Automatic Deployments

**Already done!** Vercel auto-deploys on every push to `main` branch.

**Workflow:**
```bash
# Make changes locally
# Test with `pnpm dev`
# Commit and push
git add .
git commit -m "Updated menu items"
git push origin main

# Vercel automatically:
# 1. Detects push
# 2. Builds project
# 3. Deploys to production
# 4. Sends you email when done (2-3 minutes)
```

### Step 8.3: Add Collaborators (Optional)

If you have a team:
1. Vercel dashboard → Settings → Members
2. Click **"Invite"**
3. Enter email addresses
4. Choose role (Viewer, Developer, Owner)
5. They can view deployment logs, manage settings

### Step 8.4: Set Up Monitoring (Optional, Free)

**Vercel Analytics (Free):**
1. Vercel dashboard → Analytics
2. Click **"Enable"**
3. See visitor count, page views, etc.

**Plausible Analytics (Privacy-friendly, Paid after trial):**
1. Sign up at [plausible.io](https://plausible.io)
2. Add your domain
3. Get tracking code
4. Add to `index.html` (optional)

**Sentry Error Tracking (Free tier available):**
1. Sign up at [sentry.io](https://sentry.io)
2. Create project (React)
3. Get DSN key
4. Add to environment variables (optional)

---

## 9. Updating Your Website

### 9.1: Update Menu Items

**To add/edit/delete menu items:**

1. Open Google Sheets (your menu spreadsheet)
2. Make changes:
   - **Add item**: Add new row with all columns filled
   - **Edit item**: Change values in existing row
   - **Delete item**: Delete entire row OR set `available = FALSE`
   - **Change price**: Update `price` column
3. Save (auto-saves)
4. Wait 30 minutes (or whatever you set in `polling.menuInterval`)
5. Website automatically updates!
6. Users see "Menu updating..." notification

**No code changes needed!**

### 9.2: Update Configuration

**To change delivery charges, business info, etc.:**

1. Open `config.json` in Google Drive
2. Download it
3. Edit values (delivery charge, business name, etc.)
4. Upload back to Google Drive (replace old file)
5. Make sure link is still public
6. Wait 15 minutes (or whatever you set in `polling.configInterval`)
7. Website automatically updates!

**No code changes needed!**

### 9.3: Update Code (Features, Design)

**To change code (colors, layout, features):**

1. Make changes locally in VS Code
2. Test with `pnpm dev`
3. Commit and push:
   ```bash
   git add .
   git commit -m "Updated header color"
   git push origin main
   ```
4. Vercel auto-deploys in 2-3 minutes
5. Check live site

### 9.4: Rollback to Previous Version

**If deployment breaks:**

1. Go to Vercel dashboard → Deployments
2. Find last working deployment (green checkmark)
3. Click **"..."** (three dots) → **"Promote to Production"**
4. Instant rollback!

---

## 10. Troubleshooting

### Issue 1: Menu Items Not Loading

**Symptom:** Homepage shows "No items found" or loading forever.

**Possible Causes:**
1. Google Sheets not public
2. Wrong CSV URL
3. CSV URL typo in `config.json`

**Solutions:**
```bash
# 1. Check Google Sheets sharing
# - Open your sheet
# - Click "Share"
# - Make sure it says "Anyone with the link can view"

# 2. Test CSV URL in browser
# - Copy CSV URL from config.json
# - Open in new browser tab
# - Should download a CSV file
# - If 404 error, URL is wrong

# 3. Verify config.json
# - Open config.json in Google Drive
# - Download and check "googleSheetUrl" value
# - Should end with `/export?format=csv&gid=0`
```

### Issue 2: Images Not Loading

**Symptom:** Broken image icons, no food photos.

**Possible Causes:**
1. Image URLs not public
2. Wrong URL format

**Solutions:**
```bash
# 1. Check image sharing in Google Drive
# - Right-click image → Share
# - Make sure "Anyone with the link can view"

# 2. Verify URL format
# Wrong: https://drive.google.com/file/d/FILE_ID/view
# Right: https://drive.google.com/uc?export=view&id=FILE_ID

# 3. Test image URL in browser
# - Copy imageUrl from Google Sheets
# - Open in new tab
# - Should display image
# - If login prompt, image is not public
```

### Issue 3: Cart Not Persisting

**Symptom:** Cart clears when refreshing page.

**Possible Causes:**
1. Missing `VITE_APP_SECRET` environment variable
2. Encryption error

**Solutions:**
```bash
# 1. Check .env file
cat .env  # Linux/Mac
type .env  # Windows

# Make sure VITE_APP_SECRET exists and is 32+ characters

# 2. Check browser console (F12)
# Look for encryption errors
# If errors, regenerate secret

# 3. Test localStorage
# Open DevTools → Application → Local Storage
# Look for "enc_cart" key
# If missing, cart not saving
```

### Issue 4: WhatsApp Button Not Working

**Symptom:** Click "Order via WhatsApp" → nothing happens or error.

**Possible Causes:**
1. Wrong WhatsApp number format
2. Phone number validation error

**Solutions:**
```bash
# 1. Check WhatsApp number in config.json
# Wrong: +91-98765-43210
# Wrong: 91 98765 43210
# Right: 919876543210 (no spaces, dashes, or +)

# 2. Test WhatsApp number
# Open: https://wa.me/919876543210
# (Replace with your number)
# Should open WhatsApp chat
# If error "Phone number not on WhatsApp", number is wrong

# 3. Update config.json
# Fix "whatsappNumber" value
# Upload to Google Drive
# Wait 15 minutes for auto-update
```

### Issue 5: Build Failing on Vercel

**Symptom:** Deployment fails with errors.

**Possible Causes:**
1. Missing environment variables
2. TypeScript errors
3. Dependency issues

**Solutions:**
```bash
# 1. Check Vercel build logs
# - Go to Vercel dashboard → Deployments
# - Click failed deployment
# - Read error message

# 2. Common fixes:
# - Add missing environment variables in Vercel settings
# - Fix TypeScript errors locally first
# - Clear Vercel cache: Deployments → ... → Clear Cache → Redeploy

# 3. Test build locally
pnpm build
# If errors, fix them before pushing
```

### Issue 6: Slow Performance (Lighthouse <95)

**Symptom:** Lighthouse score below 95.

**Possible Causes:**
1. Large images
2. Too many items per page

**Solutions:**
```bash
# 1. Optimize images
# - Compress images to <200KB each
# - Use WebP format
# - Tools: TinyPNG, Squoosh

# 2. Reduce items per page
# - Open MenuContext.tsx
# - Change itemsPerPage to 8 (default is 10)

# 3. Enable prefetching
# - Open config.json
# - Set "prefetchEnabled": true
```

### Issue 7: "Menu updating..." Overlay Stuck

**Symptom:** Resync overlay shows forever.

**Possible Causes:**
1. Polling interval too short
2. Google Sheets quota exceeded

**Solutions:**
```bash
# 1. Increase polling interval
# - Open config.json
# - Change "menuInterval" to 60 (from 30)
# - Upload to Google Drive

# 2. Check Google Sheets quota
# - Google allows 500 requests/100 seconds
# - If exceeded, wait 1 hour
# - Then increase interval

# 3. Clear browser cache
# - Press Ctrl+Shift+Delete
# - Clear cached images and files
# - Reload page
```

### Issue 8: Cart Shows Wrong Total

**Symptom:** Bill calculation incorrect.

**Possible Causes:**
1. Tax being calculated separately (should NOT happen)
2. Delivery charge logic error

**Solutions:**
```bash
# 1. Verify config.json
# Make sure: "taxIncluded": true

# 2. Check delivery charge
# - Open CartContext.tsx
# - Log bill breakdown in console
# - Verify math: subtotal + delivery = total (NO tax!)

# 3. Test scenarios:
# - Cart ₹450 → delivery ₹40 → total ₹490
# - Cart ₹550 → delivery FREE → total ₹550
```

---

## 🎓 Additional Resources

### Video Tutorials (Coming Soon)
- How to set up Google Sheets
- Deploying to Vercel
- Adding new menu items
- Customizing colors and design

### Documentation
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Vercel Documentation](https://vercel.com/docs)
- [Google Sheets API](https://developers.google.com/sheets/api)

### Support
- **GitHub Issues:** Report bugs or ask questions
- **Email:** [your-email@example.com]
- **WhatsApp:** [your-support-number]

---

## ✅ Setup Checklist

Before going live, verify:

- [ ] Google Sheets public, CSV URL works
- [ ] Config.json public, download URL works
- [ ] All menu items have valid images
- [ ] WhatsApp number tested (wa.me link works)
- [ ] Environment variables set in Vercel
- [ ] Website deployed to Vercel successfully
- [ ] Homepage loads without errors
- [ ] Menu displays all items correctly
- [ ] Filters and search work
- [ ] Cart persists across refreshes
- [ ] Bill calculation correct (no separate tax)
- [ ] WhatsApp order message formatted correctly
- [ ] Platform redirects work (if enabled)
- [ ] Mobile view looks good (test on phone)
- [ ] Lighthouse score 95+ on all metrics
- [ ] No console errors in production

---

**Congratulations! Your cloud kitchen website is live!** 🎉

**Next steps:**
1. Share your website URL with customers
2. Post on social media
3. Add to Google My Business
4. Print QR codes for takeaway orders
5. Start taking orders!

---

*Last Updated: 2025-12-25*
*Questions? Open an issue on GitHub or email support.*
