# Sample Data Setup Instructions

This guide will help you quickly test the website using the provided sample data.

---

## 📁 Files Provided

1. **sample-menu.csv** - 26 menu items with real food images
2. **sample-config.json** - Pre-configured settings (just needs 2 values)

---

## 🚀 Quick Setup (5 Minutes)

### Step 1: Upload Menu to Google Sheets

**Option A: Import CSV (Recommended)**

1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new blank spreadsheet
3. File → Import → Upload tab
4. Select **sample-menu.csv**
5. Import settings:
   - Import location: **Replace spreadsheet**
   - Separator type: **Comma**
   - Convert text to numbers: **Yes**
6. Click **Import data**
7. Your menu is now in Google Sheets! ✅

**Option B: Copy-Paste**

1. Open **sample-menu.csv** in Excel or Notepad
2. Select all and copy (Ctrl+A, Ctrl+C)
3. Go to [Google Sheets](https://sheets.google.com)
4. Create new spreadsheet
5. Paste in cell A1 (Ctrl+V)
6. Data → Split text to columns → Comma separator

---

### Step 2: Make Sheet Public & Get CSV URL

1. Click **Share** button (top-right)
2. Change "Restricted" to **"Anyone with the link"**
3. Set permission to **"Viewer"**
4. Click **Copy link**
5. Your link looks like:
   ```
   https://docs.google.com/spreadsheets/d/1a2B3c4D5e6F7g8H9i0J/edit?usp=sharing
   ```

6. **Extract the Sheet ID** (the long string between `/d/` and `/edit`):
   ```
   1a2B3c4D5e6F7g8H9i0J
   ```

7. **Create CSV export URL**:
   ```
   https://docs.google.com/spreadsheets/d/1a2B3c4D5e6F7g8H9i0J/export?format=csv&gid=0
   ```
   *(Replace the ID with your actual Sheet ID)*

8. **Test the URL** - Open it in browser, should download a CSV file ✅

---

### Step 3: Update Config File

1. Open **sample-config.json** in any text editor
2. Find these two lines and update:

**Line 2 - Google Sheet URL:**
```json
"googleSheetUrl": "https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/export?format=csv&gid=0",
```
Replace with your CSV export URL from Step 2.

**Line 5 - WhatsApp Number:**
```json
"whatsappNumber": "919876543210",
```
Replace with your WhatsApp number in this format:
- Start with country code (91 for India)
- No spaces, no dashes, no + sign
- Example: 919876543210 (for +91 98765 43210)

3. **Save the file** as `config.json`

---

### Step 4: Upload Config to Google Drive

1. Go to [Google Drive](https://drive.google.com)
2. Click **New** → File upload
3. Select your updated **config.json**
4. Right-click the uploaded file → **Share**
5. Change to **"Anyone with the link"** → **Viewer**
6. Click **Copy link**
7. Your link looks like:
   ```
   https://drive.google.com/file/d/9Z8Y7x6W5v4U3t2S1/view?usp=sharing
   ```

8. **Extract the File ID** (between `/d/` and `/view`):
   ```
   9Z8Y7x6W5v4U3t2S1
   ```

9. **Create direct download URL**:
   ```
   https://drive.google.com/uc?export=download&id=9Z8Y7x6W5v4U3t2S1
   ```
   *(Replace the ID with your actual File ID)*

10. **Test the URL** - Open in browser, should download config.json ✅

---

### Step 5: Update .env File

1. Open `.env` file in project root
2. Update these two lines:

```env
VITE_CONFIG_URL=https://drive.google.com/uc?export=download&id=YOUR_FILE_ID
VITE_APP_SECRET=your-random-32-character-secret-key-here
```

**For VITE_APP_SECRET:**
- You can use any random string (32+ characters)
- Or generate one: `openssl rand -base64 32` (in terminal)
- Example: `aB9xY2pQ7mN4kL8vC3zD6wE1rT5uI0oP`

3. Save the file

---

### Step 6: Test Locally

```bash
# Start dev server
pnpm dev

# Visit http://localhost:5173
```

**You should see:**
- ✅ 26 menu items loaded
- ✅ Food images displayed
- ✅ Category filters working (veg, nonveg, bestseller)
- ✅ Dietary tag filters (jain, spicy, vegan)
- ✅ Search functionality
- ✅ Add to cart working
- ✅ Bill calculation correct (tax included!)
- ✅ WhatsApp order button working

---

## 🎯 Sample Menu Overview

The sample menu includes:

**26 Items Total:**
- 🥗 **16 Vegetarian items** (veg category)
- 🍗 **7 Non-Vegetarian items** (nonveg category)
- 🍱 **2 Combo meals** (combos category)
- ⭐ **10 Bestsellers** (popular flag)

**Categories:**
- Starters (5 items)
- Mains (11 items)
- Breads (3 items)
- Rice (3 items)
- Desserts (2 items)
- Beverages (2 items)
- Combos (2 items)

**Dietary Tags:**
- Jain (6 items)
- Spicy (10 items)
- Mild (3 items)
- Vegan (4 items)

**Price Range:**
- Minimum: ₹30 (Tandoori Roti, Masala Chai)
- Maximum: ₹450 (Non-Veg Combo)
- Average: ₹160

**All images are:**
- High-quality food photography from Unsplash
- Publicly accessible (no authentication needed)
- Optimized for web (400px width)
- Free to use

---

## 🔧 Customization Tips

### Change Menu Items

1. Open your Google Sheet
2. Edit any row:
   - Change prices
   - Update descriptions
   - Mark items unavailable (`available` = FALSE)
   - Add new items (copy a row, change details)
3. Save (auto-saves in Google Sheets)
4. Wait 30 minutes for auto-sync
   - Or refresh your browser to see changes immediately in dev mode

### Change Images

Replace image URLs in the `imageUrl` column with:
- Your own images hosted on Google Drive (make public)
- Other food image URLs from:
  - Unsplash: `https://images.unsplash.com/photo-XXXXXX?w=400`
  - Pexels: `https://images.pexels.com/photos/XXXXXX/pexels-photo-XXXXXX.jpeg?w=400`
  - Your own image hosting

### Change Business Details

Edit `sample-config.json`:
- Business name, tagline
- Operating hours
- Delivery areas
- Social media links
- Minimum order value
- Delivery charges

Then re-upload to Google Drive (same File ID, just replace the file).

---

## ✅ Verification Checklist

After setup, verify:

- [ ] Google Sheet has 26 items
- [ ] CSV export URL downloads CSV when opened
- [ ] Config JSON has correct Sheet URL
- [ ] Config JSON has your WhatsApp number
- [ ] Google Drive config file is public
- [ ] Direct download URL downloads JSON when opened
- [ ] .env has both URLs set correctly
- [ ] Dev server shows menu items with images
- [ ] No console errors in browser DevTools

---

## 🚨 Troubleshooting

### Menu Not Loading

**Problem:** Blank menu page, no items

**Check:**
1. Open browser console (F12) - any errors?
2. Network tab - is CSV request failing?
3. Visit CSV URL directly - does it download?
4. Is Sheet public? Check sharing settings

**Fix:**
- Make sure Sheet is set to "Anyone with link can view"
- Verify CSV URL format is correct
- Check VITE_CONFIG_URL in .env

---

### Images Not Showing

**Problem:** Placeholder images instead of food photos

**Check:**
1. Open image URL directly in browser - does it load?
2. Browser console - any CORS errors?
3. Are URLs starting with `https://`?

**Fix:**
- Unsplash images should work (already public)
- If using Google Drive images, make them public
- Check image URLs are complete and valid

---

### Config Not Loading

**Problem:** Default values showing, delivery charges wrong

**Check:**
1. Visit config download URL - does it download JSON?
2. Is JSON file valid? (paste in jsonlint.com)
3. Did you update both URLs in config.json?

**Fix:**
- Verify Google Drive file is public
- Check direct download URL format
- Ensure JSON syntax is valid (no trailing commas)

---

### WhatsApp Not Opening

**Problem:** Click WhatsApp button, nothing happens

**Check:**
1. Browser console - any errors?
2. Is WhatsApp number in correct format? (919876543210)
3. Does number have WhatsApp installed?

**Fix:**
- Format: country code + number (no spaces/dashes)
- Test with your own WhatsApp number first
- Check browser pop-up blocker settings

---

## 📊 Sample Data Statistics

```
Menu Items:        26
Categories:        8 (starters, mains, breads, rice, desserts, beverages, combos, bestseller)
Dietary Tags:      7 (jain, spicy, mild, vegan, general)
Price Range:       ₹30 - ₹450
Average Price:     ₹160
CSV File Size:     ~4 KB
Image URLs:        26 Unsplash URLs
Total Images Size: ~2 MB (when loaded)
```

---

## 🎉 You're Ready!

Once you've completed Steps 1-6 and verified everything works:

1. **Test the full order flow:**
   - Browse menu
   - Add items to cart
   - Add special notes
   - Fill order form
   - Click WhatsApp button
   - Verify message format

2. **Test on mobile:**
   - Open on your phone
   - Test touch interactions
   - Verify WhatsApp opens app (not browser)

3. **Ready to deploy?**
   - Follow [NEXT_STEPS.md](./NEXT_STEPS.md)
   - Deploy to Vercel (10 minutes)
   - Share your live site!

---

## 💡 Pro Tips

1. **Start with sample data** - Get everything working first
2. **Then replace gradually** - Change items one by one
3. **Test after each change** - Verify it still works
4. **Keep CSV backup** - Download a copy regularly
5. **Monitor auto-sync** - Check menu updates every 30 min

---

## 📞 Need Help?

- Check [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) - Detailed troubleshooting
- Check [SETUP_GUIDE.md](./SETUP_GUIDE.md) - Full setup instructions
- Open browser console - Look for error messages
- Verify all URLs work when opened directly

---

**Happy Testing!** 🍽️

Your cloud kitchen website is ready to test with real-looking data!
