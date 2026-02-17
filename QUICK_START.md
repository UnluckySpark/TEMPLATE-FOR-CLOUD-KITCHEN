# Quick Start Guide (5 Minutes)

**Get up to speed on the project in 5 minutes**

---

## Current Project Status

### What's Done
- ✅ Complete technical architecture designed
- ✅ 12 milestones planned (16 days)
- ✅ Technology stack selected
- ✅ Security approach finalized
- ✅ Data structure designed (Google Sheets + Drive)
- ✅ Component architecture planned
- ✅ Testing strategy defined

### What's Next
- [ ] Milestone 1: Project Foundation (Days 1-2)
- [ ] Milestone 2: Data Layer & Encryption (Days 3-4)
- [ ] Milestone 3-12: Remaining implementation

### Current Milestone
**Milestone 1: Project Foundation** (Days 1-2)

**Goal:** Set up development environment and project structure

**Key Tasks:**
- Initialize Vite + React + TypeScript
- Configure Tailwind CSS
- Set up folder structure
- Create basic Layout component
- Set up React Router

---

## Getting Running (5 Minutes)

### Prerequisites
```bash
# Required
Node.js 18+ (use nvm if needed)
pnpm 8.x+ (faster than npm)
Git
VS Code (recommended)
```

### Installation
```bash
# 1. Clone repository (if you have one)
git clone https://github.com/yourusername/cloud-kitchen-website.git
cd cloud-kitchen-website

# 2. Install dependencies
pnpm install

# 3. Copy environment template
cp .env.example .env

# 4. Update .env with:
#    VITE_CONFIG_URL=<your-google-drive-config-url>
#    VITE_APP_SECRET=<random-16+ chars>

# 5. Start dev server
pnpm dev

# Visit: http://localhost:5173
```

### First Time Setup (from scratch)
```bash
# 1. Create project
pnpm create vite@latest cloud-kitchen --template react-ts

# 2. Install dependencies
cd cloud-kitchen
pnpm install

# 3. Install additional packages
pnpm add -D tailwindcss postcss autoprefixer
pnpm add @headlessui/react lucide-react papaparse zustand

# 4. Initialize Tailwind
pnpm exec tailwindcss init -p

# 5. Set up Git
git init
git add .
git commit -m "Initial commit"
```

---

## Key Concepts to Remember

### 100% Frontend-Only
- No backend server needed
- Data from Google Sheets (CSV export)
- Config from Google Drive (JSON)
- Orders go through WhatsApp

### Tax Included in Price
- Menu prices already include tax
- No separate tax calculation
- Simpler bill breakdown
- More honest to customers

### Encrypted Cart
- All cart data encrypted with AES-GCM-256
- Stored in localStorage
- Encrypted/decrypted using app secret (VITE_APP_SECRET)
- User data not readable via DevTools

### Hash-Based Polling
- Menu checked every 30 minutes
- Uses SHA-256 hash comparison
- Only updates if hash changed (saves bandwidth)
- Shows "Menu updating..." overlay on change

### Per-Item Notes
- Users can add special notes to items
- "Less spicy", "extra sauce", etc.
- Encrypted in cart
- Sent to WhatsApp with order

---

## Common Commands

### Development
```bash
pnpm dev              # Start dev server (http://localhost:5173)
pnpm build            # Build for production
pnpm preview          # Preview production build locally
pnpm lint             # Check code quality
pnpm lint --fix       # Auto-fix linting issues
```

### Testing
```bash
pnpm test             # Run unit tests (Vitest)
pnpm test:watch      # Watch mode
pnpm test:coverage   # Generate coverage report
```

### Type Checking
```bash
pnpm type-check       # Run TypeScript checks
```

### Deployment
```bash
# Push to GitHub (auto-deploys to Vercel)
git add .
git commit -m "Your message"
git push origin main
```

---

## Project Structure (Quick Reference)

```
src/
├── components/          # React components
│   ├── layout/         # Header, Footer
│   ├── home/           # Home page
│   ├── menu/           # Menu & filters
│   ├── cart/           # Cart & checkout
│   ├── order/          # Order form
│   └── common/         # Reusable UI
├── pages/              # Page components
├── services/           # API calls, data fetching
├── utils/              # Helper functions
├── hooks/              # Custom React hooks
├── context/            # Global state (React Context)
├── types/              # TypeScript types
├── assets/             # Static files
└── App.tsx             # Root component

tests/
├── unit/               # Vitest
├── integration/        # React Testing Library
└── e2e/               # Playwright
```

---

## Environment Variables (.env)

```bash
# Google Drive config URL (direct download link)
VITE_CONFIG_URL=https://drive.google.com/uc?export=download&id=YOUR_FILE_ID

# Random string for encryption key derivation (16+ characters)
VITE_APP_SECRET=your-random-secret-key-minimum-16-chars

# Optional: Analytics
VITE_PLAUSIBLE_DOMAIN=yourdomain.com

# Optional: Error tracking
VITE_SENTRY_DSN=https://your-sentry-key@sentry.io/projectid
```

**Never commit `.env` to Git!**

---

## Google Sheets Setup (Quick)

### 1. Create Menu Sheet
- Create new Google Sheet
- Add columns: `id, name, description, price, categories, dietaryTags, imageUrl, popular, available`
- Add sample items (5-10 minimum)
- Make sheet public: File → Share → "Anyone with the link can view"

### 2. Get CSV Export URL
```
https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv&gid=0
```
Replace `SHEET_ID` with your sheet ID from URL

### 3. Update Google Sheets Config
In `config.json` (Google Drive):
```json
{
  "googleSheetUrl": "https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv&gid=0",
  ...
}
```

---

## Google Drive Config Setup (Quick)

### 1. Create config.json
```json
{
  "business": {
    "name": "Your Kitchen Name",
    "phone": "+91-9876543210",
    "whatsappNumber": "919876543210"
  },
  "googleSheetUrl": "https://docs.google.com/spreadsheets/d/.../export?format=csv",
  "pricing": {
    "currency": "INR",
    "taxIncluded": true,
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
      "freeAbove": 600
    }
  },
  "polling": {
    "menuIntervalMinutes": 30,
    "configIntervalMinutes": 15
  }
}
```

### 2. Upload to Google Drive
- Right-click → Share → "Anyone with the link"
- Get download URL: `https://drive.google.com/uc?export=download&id=FILE_ID`
- Set as `VITE_CONFIG_URL` in `.env`

---

## Development Workflow

### 1. Start Day
```bash
cd cloud-kitchen-website
pnpm dev
```

### 2. Make Changes
- Edit files in `src/`
- Hot reload auto-refreshes browser
- See errors in terminal and browser

### 3. Test
```bash
pnpm test:watch
```

### 4. Commit
```bash
git add .
git commit -m "feat: Add [feature] to [component]"
git push origin main
```

### 5. Deploy
- Vercel auto-deploys on push to main
- Check deployment in Vercel dashboard
- Production URL ready in 2-3 minutes

---

## Milestones at a Glance

| Day(s) | Milestone | Focus |
|--------|-----------|-------|
| 1-2 | Project Foundation | Setup & tooling |
| 3-4 | Data Layer | APIs & encryption |
| 5 | State Management | Context setup |
| 6 | Polling System | Auto-updates |
| 7 | Prefetching | Performance |
| 8 | Bill Calculator | Billing logic |
| 9 | WhatsApp | Order integration |
| 10-11 | UI Components | User interface |
| 12 | Performance | Lighthouse 95+ |
| 13 | PWA | Offline support |
| 14-15 | Testing & QA | Tests & security |
| 16 | Deployment | Production launch |

---

## Important Files to Know

| File | Purpose |
|------|---------|
| `ARCHITECTURE.md` | Complete technical design |
| `MILESTONES.md` | Detailed milestone breakdown |
| `SESSION_HISTORY.md` | Decisions & context |
| `DEPLOYMENT.md` | Step-by-step deployment |
| `TESTING_GUIDE.md` | How to run tests |
| `templates/config.template.json` | Config template |
| `.env.example` | Environment variables |
| `vite.config.ts` | Vite configuration |
| `tailwind.config.js` | Tailwind configuration |

---

## Quick Debugging

### App won't start
```bash
# Clear node_modules and reinstall
rm -rf node_modules
pnpm install
pnpm dev
```

### Env variables not loading
```bash
# Make sure .env file exists
# Restart dev server after changing .env
pnpm dev  # Ctrl+C to stop, pnpm dev to start
```

### Build fails
```bash
# Check TypeScript errors
pnpm type-check

# Check for console errors
pnpm lint
pnpm lint --fix
```

### Tests failing
```bash
# Run in watch mode to see what's wrong
pnpm test:watch
```

---

## Resources & Links

- **React Docs**: https://react.dev
- **Vite Docs**: https://vitejs.dev
- **Tailwind Docs**: https://tailwindcss.com
- **TypeScript Docs**: https://www.typescriptlang.org
- **Web Crypto API**: https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API
- **Vercel Docs**: https://vercel.com/docs

---

## Key Takeaways

1. **Frontend-Only**: No backend needed
2. **Tax in Price**: Simplifies billing
3. **Encrypted Cart**: AES-GCM-256 security
4. **Hash Polling**: Efficient updates every 30 min
5. **WhatsApp Orders**: No automated processing
6. **16-Day Timeline**: 12 milestones planned
7. **Lighthouse 95+**: Performance target
8. **₹0/Month**: Free hosting on Vercel
9. **Per-Item Notes**: User flexibility
10. **PWA Ready**: Offline + installable

---

**Status:** Ready to start Milestone 1
**Next Step:** Initialize Vite project (see Installation section)
**Estimated Time to Production:** 16 days

**Questions?** Refer to SESSION_HISTORY.md for decisions, ARCHITECTURE.md for design
