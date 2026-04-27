# EXO-8 UX Kickoff: Restaurant MVP Mobile-First UX/UI Package

## 1) UX Brief

### Product Goal
Help local restaurants convert mobile visitors into paying customers through two high-intent actions:
- Add menu items to cart and place an order.
- Reserve a table with minimal friction.

### Primary Users
- Busy local customers ordering from phone.
- Returning customers who reorder popular items.
- Families/groups booking tables for specific time windows.

### Success Metrics (MVP)
- Menu-to-cart conversion rate.
- Cart-to-order completion rate.
- Booking completion rate.
- Time to complete key task (< 90 seconds target for both flows).

### UX Principles
- Mobile-first single-thumb reach for core actions.
- Fast scanning: photo, name, price, CTA visible in first viewport.
- Progressive disclosure: show only critical form fields first.
- Bilingual-ready spacing and truncation safety for English + Bengali.

## 2) Information Architecture (Digital Menu + Table Booking)

### Top-Level Navigation (Mobile Bottom Bar)
1. Home
2. Menu
3. Booking
4. Cart
5. Account

### Menu IA
1. Menu Landing
2. Category List (Popular, Biriyani, Grill, Drinks, Desserts)
3. Item Card + Quick Add
4. Item Detail (modifiers, spice level, add-ons)
5. Cart
6. Checkout (contact, address/table option, payment)
7. Order Confirmation

### Booking IA
1. Booking Landing
2. Party Size + Date + Time picker
3. Contact Details
4. Special Request (optional)
5. Booking Confirmation

## 3) Mobile-First Wireframes (Low-Fidelity)

### A) Menu Landing
```text
+------------------------------------------------+
| [Restaurant Name]      [EN | BN]               |
| Search dishes...                                 |
| [Popular] [Biriyani] [Grill] [Drinks] [More]    |
|                                                 |
| [Image] Chicken Kacchi                          |
| BDT 420 | 20-25 min            [-] 1 [+]       |
| [Customize]                          [Add]       |
|                                                 |
| [Image] Beef Tehari                             |
| BDT 360 | 18-22 min            [-] 0 [+]       |
| [Customize]                          [Add]       |
|                                                 |
| Bottom Bar: Home | Menu | Booking | Cart(2)     |
+------------------------------------------------+
```

### B) Item Detail + Modifiers
```text
+------------------------------------------------+
| < Back                                           |
| [Large photo]                                    |
| Chicken Kacchi                                   |
| BDT 420                                           |
| Select portion: ( ) Half (x) Full               |
| Spice level: [Mild] [Medium] [Hot]              |
| Add-ons: [+ Egg BDT 30] [+ Salad BDT 40]        |
| Notes (optional)                                 |
| [Add to Cart - BDT 490] (sticky bottom CTA)     |
+------------------------------------------------+
```

### C) Cart + Checkout
```text
+------------------------------------------------+
| Cart (2 items)                                   |
|--------------------------------------------------|
| Chicken Kacchi  Full   BDT 420   [-]1[+]        |
| Add-on Egg            BDT 30                    |
|--------------------------------------------------|
| Subtotal                  BDT 450               |
| Delivery                   BDT 40               |
| Total                     BDT 490               |
| [Continue to Checkout] (sticky)                 |
+------------------------------------------------+
| Checkout Step 1: Contact                          |
| Name, Phone, Delivery/Table toggle               |
| [Next: Payment]                                   |
+------------------------------------------------+
```

### D) Table Booking Flow
```text
+------------------------------------------------+
| Book a Table                                     |
| Party size: [2] [4] [6] [8+]                    |
| Date: [Mon, Apr 27]                              |
| Time slots: [7:00] [7:30] [8:00] [8:30]         |
| [Continue]                                       |
+------------------------------------------------+
| Contact: Name, Phone                             |
| Special request (optional)                       |
| [Confirm Booking]                                |
+------------------------------------------------+
| Success: "Table reserved" + WhatsApp reminder    |
+------------------------------------------------+
```

### E) Key Edge States
- Empty cart: show popular items + one-tap quick add.
- Booking slot unavailable: suggest nearest 3 alternatives.
- Slow network: skeleton cards + retry CTA.
- Payment failure: preserve form state; show retry/change payment.

## 4) UI Direction (MVP)

### Visual Direction
- Tone: modern local food brand, warm and appetizing.
- Color intent:
  - Primary action: warm orange/red family for CTA clarity.
  - Surface: off-white cards with strong contrast text.
  - Feedback: green success, amber warning, red error.
- Border radius: medium-large for touch friendliness.
- Elevation: subtle card shadows; sticky CTA always high contrast.

### Typography & Content Density
- Base mobile text: 16px.
- Minimum tappable control: 44px height.
- Price and CTA hierarchy stronger than description text.
- Bengali fallback line-height slightly larger to avoid clipping.

### Accessibility Baseline
- Contrast target: WCAG AA for text and CTA labels.
- Touch targets >= 44x44.
- Form error messages inline and screen-reader accessible.

## 5) Bilingual (English + Bengali) Readiness Rules
- Reserve +20% width for labels that expand in Bengali.
- Prevent 1-line hard truncation on dish names; allow 2 lines.
- Keep CTA labels short in both languages (e.g., "Add" / "Jog Koro").
- Use number formats consistently for currency and time.

## 6) Handoff Notes for CTO (Next.js + Tailwind)
- Build pages in `apps/web/app` route groups:
  - `/menu`
  - `/menu/[itemId]`
  - `/cart`
  - `/checkout`
  - `/booking`
  - `/booking/confirmation`
- Extract reusable UI primitives:
  - `MobileBottomNav`, `CategoryChips`, `MenuItemCard`, `QuantityStepper`, `StickyCheckoutBar`, `TimeSlotGrid`.
- Prefer server components for initial data fetch; client components for cart, stepper, and booking slot interactions.
- Keep interaction latency low using optimistic cart updates.
- Add loading/skeleton states for menu list and booking slots.
- Prepare string dictionary structure for bilingual copy:
  - `en` and `bn` keys for all static labels.

## 7) Build Priority (Implementation Order)
1. Menu list + quick add + cart badge.
2. Item detail modifiers + sticky add-to-cart.
3. Cart and checkout contact step.
4. Booking flow (slot select -> contact -> confirmation).
5. Edge states and bilingual QA sweep.

## 8) QA Acceptance Snapshot
- User can add an item and reach checkout in <= 5 taps from menu.
- User can complete booking in <= 6 taps from booking landing.
- No layout break on long Bengali dish names.
- Sticky CTA remains visible above mobile keyboard.
