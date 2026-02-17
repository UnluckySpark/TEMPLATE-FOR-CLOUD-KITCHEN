# WhatsApp Message Format Example

This document shows the formatted WhatsApp message that customers will send when ordering.

## Example Order Details

**Customer:**
- Name: Raj Kumar
- Phone: 9876543210

**Cart Items:**
- 2× Paneer Tikka @ ₹170 each = ₹340
  - Special Note: "Extra spicy"
- 1× Dal Makhani @ ₹180 each = ₹180
  - Special Note: "Less butter"
- 1× Gulab Jamun @ ₹80 each = ₹80

**Delivery:**
- Type: Train Delivery
- Train No: 12345
- Seat: A23
- Coach: B4

**Special Instructions:**
"Please deliver before 6 PM. Call on arrival."

---

## Generated WhatsApp Message

```
🍽️ *New Order from Tasty Kitchen*
━━━━━━━━━━━━━━━━━━

👤 *Customer Details*
Name: Raj Kumar
Phone: 9876543210

📦 *Order Items*
2× Paneer Tikka - ₹340
   _Note: Extra spicy_
1× Dal Makhani - ₹180
   _Note: Less butter_
1× Gulab Jamun - ₹80

💰 *Bill Summary*
Subtotal: ₹600
Delivery: ~₹50~ *FREE!*
━━━━━━━━━━━━━━━━━━
*TOTAL: ₹600*
_All prices include applicable taxes_

📍 *Delivery Details*
Type: Train Delivery 🚂
Train No: 12345
Seat: A23, Coach: B4

📝 *Special Instructions*
Please deliver before 6 PM. Call on arrival.

━━━━━━━━━━━━━━━━━━
_Ordered via Tasty Kitchen Website_
```

---

## Key Features

### ✅ Per-Item Special Notes
- Each item can have custom notes (e.g., "less spicy", "extra sauce")
- Notes appear indented and italicized under each item
- Encrypted in localStorage for privacy

### ✅ Tax-Inclusive Pricing
- No separate tax line in bill
- Clear notice: "All prices include applicable taxes"
- Simplified billing for customers

### ✅ Free Delivery Indication
- Shows original charge with strikethrough when waived
- Displays "FREE!" in bold
- Customer sees savings

### ✅ Delivery Type Support
- **Home Delivery:** Address field
- **Train Delivery:** Train no., Seat, Coach fields
- Different icons (truck vs train)

### ✅ Overall Order Notes
- "Special Instructions" section at bottom
- For overall requests (timing, contact method, etc.)
- Optional field

### ✅ WhatsApp Link
When customer clicks "Order via WhatsApp":
1. Message is generated and URL-encoded
2. Opens WhatsApp (app or web) in new tab
3. Pre-filled message ready to send
4. Customer can review and edit before sending

**Example Link:**
```
https://wa.me/919876543210?text=%F0%9F%8D%BD%EF%B8%8F%20*New%20Order...
```

---

## Implementation

**Files:**
- `src/utils/whatsappFormatter.ts` - Message generation
- `src/components/order/WhatsAppButton.tsx` - Send button
- `src/types/order.ts` - Order types
- `src/context/CartContext.tsx` - Per-item notes support

**Functions:**
- `formatWhatsAppOrder()` - Generate formatted message
- `generateWhatsAppLink()` - Create wa.me URL
- `validateOrder()` - Validate before sending
- `sanitizeInput()` - Prevent XSS
- `formatItemSummary()` - "5 items (3 dishes)"

**Security:**
- Input sanitization (remove < > javascript:)
- URL encoding for WhatsApp
- Per-item notes encrypted in localStorage
- Order history encrypted

---

## Compact Format

For quick orders, there's also a compact format:

```
🍽️ *New Order*

2× Paneer Tikka
   _Extra spicy_
1× Dal Makhani
   _Less butter_
1× Gulab Jamun

Total: *₹600*
🚂 Train 12345, Seat A23

📝 Please deliver before 6 PM. Call on arrival.
```

---

## Customer Experience

1. **Add items to cart** → Click cart icon
2. **Add special notes** → Per-item text input (e.g., "less spicy")
3. **Go to checkout** → Fill customer & delivery details
4. **Add overall notes** → Special instructions textarea
5. **Click "Order via WhatsApp"** → Opens WhatsApp with pre-filled message
6. **Review & Send** → Customer can edit before sending
7. **Restaurant receives** → Well-formatted order with all details

**Benefits:**
- ✅ No app download required
- ✅ Customer can edit message before sending
- ✅ Direct communication with restaurant
- ✅ Order history saved (last 10 orders)
- ✅ Works on desktop and mobile
