# EXO-8 Component Inventory and Tailwind-Friendly Spec

## Component Inventory

### 1) `MobileBottomNav`
- Purpose: Persist primary navigation and cart visibility.
- Slots: Home, Menu, Booking, Cart, Account.
- States:
  - Default
  - Active tab
  - Cart badge (> 0)
  - Hidden on keyboard open (checkout forms)
- Tailwind structure:
  - Wrapper: `fixed bottom-0 inset-x-0 h-16 border-t bg-white`
  - Items: `flex-1 grid place-items-center text-xs`

### 2) `CategoryChips`
- Purpose: Fast category switching in menu view.
- States: default, selected, disabled-loading.
- Tailwind:
  - Row: `flex gap-2 overflow-x-auto pb-2`
  - Chip: `rounded-full px-4 py-2 text-sm whitespace-nowrap`

### 3) `MenuItemCard`
- Purpose: Display image, name, price, ETA, quick quantity controls.
- States: default, out-of-stock, loading-skeleton.
- Tailwind:
  - Card: `rounded-2xl border bg-white p-3 shadow-sm`
  - Layout: `grid grid-cols-[88px_1fr] gap-3`

### 4) `QuantityStepper`
- Purpose: Increment/decrement with safe touch targets.
- States: zero, min, max, disabled.
- Tailwind:
  - Wrapper: `inline-flex items-center rounded-xl border`
  - Buttons: `h-11 w-11 grid place-items-center`

### 5) `StickyCheckoutBar`
- Purpose: Keep conversion CTA visible.
- States: enabled, disabled-invalid, loading.
- Tailwind:
  - Wrapper: `fixed bottom-16 inset-x-0 p-3 bg-white border-t`
  - Button: `h-12 w-full rounded-xl font-semibold`

### 6) `TimeSlotGrid`
- Purpose: Select booking slots quickly.
- States: available, selected, unavailable, loading.
- Tailwind:
  - Grid: `grid grid-cols-3 gap-2`
  - Slot: `h-11 rounded-lg border text-sm`

## Screen Composition Map

### `/menu`
- `MobileBottomNav`
- Search input
- `CategoryChips`
- `MenuItemCard` list
- `StickyCheckoutBar` (appears when cart count > 0)

### `/menu/[itemId]`
- Hero image
- Modifier groups
- Notes field
- `StickyCheckoutBar` with final computed price

### `/cart`
- Cart line list
- `QuantityStepper`
- Price summary block
- Sticky CTA -> `/checkout`

### `/checkout`
- Stepper header
- Contact form
- Delivery/Table toggle
- Payment selection
- Place order CTA

### `/booking`
- Party size selector
- Date selector
- `TimeSlotGrid`
- Contact form
- Confirm CTA

## State Matrix (Core)

- Menu fetch:
  - `idle`, `loading`, `success`, `error`
- Cart:
  - `empty`, `active`, `updating`, `error`
- Booking slots:
  - `loading`, `available`, `no_slots`, `error`
- Checkout:
  - `editing`, `valid`, `submitting`, `failed`, `success`

## Content Rules

- Dish title max visible lines: 2 (`line-clamp-2`).
- Price always visible without truncation.
- Error copy short and action-oriented.
- Bilingual strings sourced from locale dictionary, never hard-coded in components.

## Analytics Hooks (Suggested)

- `menu_item_quick_add`
- `menu_item_view_details`
- `cart_checkout_start`
- `checkout_submit_success`
- `booking_slot_selected`
- `booking_submit_success`

## Engineering Notes

- Keep cart in client state with optimistic updates, then reconcile with API.
- Booking slot data should revalidate on date/time change.
- Guard against duplicate submit with disabled pending CTA state.
- Preserve form values on API errors.