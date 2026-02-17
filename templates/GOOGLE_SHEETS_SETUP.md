# Google Sheets Setup Guide

Complete step-by-step guide to create and configure your Google Sheet as the data source for your Cloud Kitchen website.

---

## Table of Contents

1. [Creating the Google Sheet](#creating-the-google-sheet)
2. [Adding Menu Items](#adding-menu-items)
3. [Sharing the Sheet](#sharing-the-sheet)
4. [Getting the CSV Export URL](#getting-the-csv-export-url)
5. [Testing the URL](#testing-the-url)
6. [Column Reference](#column-reference)
7. [Tips & Best Practices](#tips--best-practices)
8. [Troubleshooting](#troubleshooting)

---

## Creating the Google Sheet

### Step 1: Go to Google Sheets

1. Visit [sheets.google.com](https://sheets.google.com)
2. Sign in with your Google Account (or create one if needed)

**Screenshot:**
```
[Navigate to sheets.google.com and click Sign In]
```

### Step 2: Create a New Sheet

1. Click the **"+ Blank"** button to create a new spreadsheet
2. Name it: **"Cloud Kitchen Menu"** (or your restaurant name)
3. Click **"Create"**

**Screenshot:**
```
[Shows Google Sheets home with "Blank" button visible]
```

---

## Adding Menu Items

### Step 3: Create Column Headers

Click on cell **A1** and add the following headers exactly as shown:

```
A1: id
B1: name
C1: description
D1: price
E1: categories
F1: dietaryTags
G1: imageUrl
H1: popular
I1: available
```

**Screenshot:**
```
[Shows spreadsheet with column headers filled in row 1]
```

### Column Format Guidelines

| Column | Format | Example | Required |
|--------|--------|---------|----------|
| **id** | Text (unique) | `item-001` | ✅ Yes |
| **name** | Text | `Paneer Tikka` | ✅ Yes |
| **description** | Text (max 100 chars) | `Cottage cheese marinated...` | ✅ Yes |
| **price** | Number (includes tax!) | `170` | ✅ Yes |
| **categories** | Comma-separated (no spaces) | `veg,starters,bestseller` | ✅ Yes |
| **dietaryTags** | Comma-separated (no spaces) | `jain,spicy` | Optional |
| **imageUrl** | Direct URL (preferably Google Drive) | `https://drive.google.com/uc?id=...` | ✅ Yes |
| **popular** | Text: TRUE or FALSE | `TRUE` | Optional |
| **available** | Text: TRUE or FALSE | `TRUE` | ✅ Yes |

---

## Step 4: Add Sample Menu Items

Click on cell **A2** and start adding your menu items. Here's a template with 5 items:

### Item 1: Paneer Tikka

```
A2: item-001
B2: Paneer Tikka
C2: Cottage cheese marinated in tandoori spices and grilled
D2: 170
E2: veg,starters,bestseller
F2: jain,spicy
G2: [IMAGE_URL_1]
H2: TRUE
I2: TRUE
```

### Item 2: Dal Makhani

```
A3: item-002
B3: Dal Makhani
C3: Creamy black lentils slow-cooked with butter and cream
D3: 180
E3: veg,mains
F3: (leave blank)
G3: [IMAGE_URL_2]
H3: TRUE
I3: TRUE
```

### Item 3: Chicken Biryani

```
A4: item-003
B4: Chicken Biryani
C4: Aromatic basmati rice cooked with succulent chicken pieces
D4: 250
E4: nonveg,mains,bestseller
F4: spicy
G4: [IMAGE_URL_3]
H4: TRUE
I4: TRUE
```

### Item 4: Gulab Jamun

```
A5: item-004
B5: Gulab Jamun
C5: Sweet milk solid balls in warm sugar syrup
D5: 80
E5: veg,desserts
F5: (leave blank)
G5: [IMAGE_URL_4]
H5: FALSE
I5: TRUE
```

### Item 5: Vegan Buddha Bowl

```
A6: item-005
B6: Vegan Buddha Bowl
C6: Quinoa with roasted seasonal vegetables and tahini dressing
D6: 220
E6: vegan,mains,bestseller
F6: glutenFree,nutFree
G6: [IMAGE_URL_5]
H6: TRUE
I6: TRUE
```

**Screenshot:**
```
[Shows spreadsheet with all 5 menu items filled in]
```

---

## Adding Images to Google Drive

Since you need image URLs, here's how to upload images to Google Drive and get their URLs:

### Step 5: Upload Images to Google Drive

1. Open Google Drive: [drive.google.com](https://drive.google.com)
2. Create a folder called **"Cloud Kitchen Images"**
3. Upload your menu item images (JPG or PNG format)

**Screenshot:**
```
[Shows Google Drive with "Cloud Kitchen Images" folder]
```

### Step 6: Get Image URLs

For each image:

1. Right-click the image → **"Open"**
2. Look at the URL in the address bar, it looks like:
   ```
   https://drive.google.com/file/d/FILE_ID_HERE/view?usp=sharing
   ```
3. Extract the **FILE_ID** (long string between `/d/` and `/view`)
4. Create the direct URL:
   ```
   https://drive.google.com/uc?id=FILE_ID
   ```

**Example:**
```
Original URL: https://drive.google.com/file/d/1mV_2pKxQ5vN8bR3cM7nP1qL6sH4fY2Z/view?usp=sharing

FILE_ID: 1mV_2pKxQ5vN8bR3cM7nP1qL6sH4fY2Z

Direct URL: https://drive.google.com/uc?id=1mV_2pKxQ5vN8bR3cM7nP1qL6sH4fY2Z
```

5. Paste this URL into the **imageUrl** column (column G) in your sheet

**Screenshot:**
```
[Shows Google Drive file details with FILE_ID highlighted in URL bar]
```

---

## Sharing the Sheet

### Step 7: Share Your Google Sheet

1. In your Google Sheet, click the **"Share"** button (top right)
2. In the dialog that appears, change **"Restricted"** to **"Anyone with the link"**
3. Select **"Viewer"** (people can view, but not edit)
4. Click **"Copy link"** and save it somewhere safe
5. Click **"Share"** button

**Screenshot:**
```
[Shows sharing dialog with "Anyone with the link" option selected]
```

---

## Getting the CSV Export URL

### Step 8: Create the CSV Export URL

Your sheet now has a URL like:
```
https://docs.google.com/spreadsheets/d/SHEET_ID/edit
```

Extract the **SHEET_ID** (long string between `/d/` and `/edit`)

Create the CSV export URL by replacing `SHEET_ID`:
```
https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv&gid=0
```

**Example:**

Original URL:
```
https://docs.google.com/spreadsheets/d/1V9mX2jKpQ5vN8bR3cM7nP1qL6sH4fY2Z/edit#gid=0
```

SHEET_ID: `1V9mX2jKpQ5vN8bR3cM7nP1qL6sH4fY2Z`

CSV Export URL:
```
https://docs.google.com/spreadsheets/d/1V9mX2jKpQ5vN8bR3cM7nP1qL6sH4fY2Z/export?format=csv&gid=0
```

---

## Testing the URL

### Step 9: Test Your CSV Export URL

1. Open a new browser tab
2. Paste your CSV export URL into the address bar
3. Press **Enter**
4. Your browser should **download a CSV file** with your menu data

**Expected Output:**
```csv
id,name,description,price,categories,dietaryTags,imageUrl,popular,available
item-001,Paneer Tikka,Cottage cheese marinated...,170,veg,starters,bestseller,jain,spicy,https://...,TRUE,TRUE
item-002,Dal Makhani,Creamy black lentils...,180,veg,mains,,https://...,TRUE,TRUE
...
```

**Screenshot:**
```
[Shows browser downloading CSV file with correct data]
```

### If Download Fails:

**Error:** Browser shows blank page or 404
- Check that SHEET_ID is correct in the URL
- Verify the sheet is shared publicly ("Anyone with the link")
- Try opening the sheet URL in incognito mode (in case of caching)

**Error:** CSV file has incorrect format
- Make sure column headers are exactly as specified
- Check that there are no blank rows in the middle
- Verify categories and dietaryTags are comma-separated with NO spaces

---

## Column Reference

### Categories (Column E)

**Main Category** (first value, determines filtering):
- `veg` - Vegetarian items
- `nonveg` - Non-vegetarian items
- `vegan` - Vegan items
- `eggetarian` - Contains eggs

**Sub-Categories** (additional values, comma-separated):
- `starters` - Appetizers
- `mains` - Main courses
- `breads` - Bread items (naan, roti, etc)
- `rice` - Rice dishes (biryani, pulao, etc)
- `desserts` - Sweet items
- `beverages` - Drinks
- `combos` - Meal combos

**Examples:**
```
veg,starters,bestseller     → Vegetarian starter, marked as bestseller
nonveg,mains                → Non-veg main course
vegan,breads,bestseller     → Vegan bread, bestseller
```

### Dietary Tags (Column F)

Common dietary preferences:
- `jain` - No onion/garlic
- `vegan` - No animal products
- `glutenFree` - No gluten
- `nutFree` - No nuts/peanuts
- `spicy` - Spicy dish
- `mild` - Mild spice level
- Leave blank if no special tags

**Examples:**
```
jain,spicy              → Jain, spicy dish
glutenFree,nutFree      → Gluten-free, nut-free
(blank)                 → No special tags
```

### Popular & Available (Columns H & I)

- Enter exactly **`TRUE`** or **`FALSE`** (in CAPITAL LETTERS)
- **popular=TRUE** → Item appears in "Popular Items" section on home page
- **available=TRUE** → Item is currently available to order
- Set **available=FALSE** to temporarily hide an item (no deletion needed)

---

## Tips & Best Practices

### Image Tips

1. **Use consistent image sizes**: 400x300px works well
2. **Compress images**: Keep under 200KB per image
3. **WebP format preferred**: Better quality at smaller size
4. **Use Google Drive URLs**: More reliable than external hosting

### Data Entry Tips

1. **Use consistent naming**: `item-001`, `item-002` (with leading zeros)
2. **Spell check descriptions**: Users will see these
3. **Don't use special characters**: Stick to letters, numbers, commas
4. **Keep descriptions brief**: Max 100 characters (fits on card)
5. **Use CAPITAL letters for TRUE/FALSE**: Must be exactly `TRUE` or `FALSE`

### Organization Tips

1. **Group items by category**: All veg items together, then nonveg, etc
2. **Mark bestsellers**: Set `popular=TRUE` for your top 5-10 items
3. **Keep description consistent**: "Marinated in...", "Cooked with...", etc
4. **Update regularly**: Add seasonal items, remove unavailable ones

### Performance Tips

1. **Don't add more than 100 items**: Website will be slow to load
2. **Compress images aggressively**: Use [TinyPNG](https://tinypng.com)
3. **Use WebP format**: Better compression than JPG/PNG
4. **Remove old items**: Archive instead of deleting (keeps history)

---

## Updating Menu Items

### To Change Prices

1. Open the Google Sheet
2. Find the item in column A (id)
3. Change the price in column D
4. Website will auto-update in 30 minutes (via polling)

**Screenshot:**
```
[Shows changing price in spreadsheet]
```

### To Add New Items

1. Go to the last row with data
2. Click the next row (e.g., if last item is row 6, click row 7)
3. Fill in all columns with new item data
4. Website updates automatically in 30 minutes

### To Mark Item Unavailable

1. Find the item in column A
2. Change column I (available) from `TRUE` to `FALSE`
3. Item disappears from menu on website (within 30 minutes)
4. No need to delete rows - just mark unavailable

### To Feature as Popular

1. Find the item in column A
2. Set column H (popular) to `TRUE`
3. Item appears in "Popular Items" section (within 30 minutes)

---

## Troubleshooting

### Issue: Website shows "Menu not loading"

**Solution 1: Check Sharing Settings**
1. Open your Google Sheet
2. Click **"Share"** button
3. Verify it says **"Anyone with the link"** (not "Restricted")
4. Click **"Change"** → Select **"Viewer"** → Click **"Share"**

**Solution 2: Check CSV Export URL**
1. Test the URL directly in browser
2. Should download CSV file with your menu data
3. If blank or error, URL is incorrect

**Solution 3: Check Column Names**
1. Verify column headers match exactly (case-sensitive)
2. No spaces in headers: `id` not `ID` or `Id`

### Issue: Categories not filtering correctly

**Problem:** Categories are `VEG,STARTERS,BESTSELLER` (uppercase)

**Solution:** Change to lowercase: `veg,starters,bestseller`

### Issue: Images not showing

**Problem 1:** Using Google Drive preview URL instead of direct URL

**Solution:** Use this format: `https://drive.google.com/uc?id=FILE_ID`

**Problem 2:** Images are too large (slows down website)

**Solution:** Compress images to under 200KB using [TinyPNG](https://tinypng.com)

### Issue: Price formatting looks wrong

**Problem:** Price is text like `"170"` instead of number `170`

**Solution:**
1. Click column D header
2. Right-click → **"Number format"**
3. Select **"Number"**

### Issue: CSV download opens as text file instead of downloading

**Problem:** Browser is opening CSV as plain text instead of downloading

**Solution:**
1. Right-click the link
2. Select **"Save link as..."**
3. Choose save location and click **"Save"**

---

## Next Steps

1. **Create this Google Sheet** with your menu items
2. **Get the CSV export URL** (as described above)
3. **Update config.json** with the CSV URL in the `googleSheet.csvUrl` field
4. **Upload config.json** to Google Drive
5. **Test the website** - menu items should load automatically
6. **Create production sheet** with real menu when ready

---

## Quick Reference

### URLs You'll Need

**Google Sheets Home:**
```
https://sheets.google.com
```

**Your Sheet URL Format:**
```
https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit
```

**CSV Export URL Format:**
```
https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/export?format=csv&gid=0
```

**Google Drive Home:**
```
https://drive.google.com
```

### Required Column Headers

```
id | name | description | price | categories | dietaryTags | imageUrl | popular | available
```

### Key Dates to Remember

- Website polls for updates every **30 minutes** (menu) and **15 minutes** (config)
- Changes to Google Sheet appear on website within 30 minutes
- No manual refresh needed - fully automatic!

---

## Support

Having issues? Check:

1. Is the sheet shared publicly? ("Anyone with the link")
2. Is the CSV URL correct? (Test download in browser)
3. Are column headers exact match? (lowercase, no spaces)
4. Are prices numbers not text? (Right-click → Format → Number)
5. Are TRUE/FALSE in capital letters? (Not true/false or True/False)

If still stuck, review the plan file: `cheerful-singing-muffin.md`

---

Good luck with your Cloud Kitchen! 🚀
