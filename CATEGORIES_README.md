# Listing Categories Documentation

This document outlines all available categories organized by listing type, along with their rate type configurations, service location logic, and booking modal logic.

## Table of Contents

- [Service Categories](#service-categories)
- [Equipment Categories](#equipment-categories)
- [Package Categories](#package-categories)
- [Rate Type Logic](#rate-type-logic)
- [Service Location Logic](#service-location-logic)
- [Equipment Per-Item Pricing](#equipment-per-item-pricing)
- [Booking Modal Logic](#booking-modal-logic)

---

## Service Categories

The following categories are available for **Service** listings:

1. **DJs & Music**
2. **Live Bands**
3. **Performers & Artists**
4. **Karaoke & Interactive**
5. **Full Service Catering**
6. **Catering**
7. **Dessert Tables**
8. **Bar Services**
9. **Specialty Beverages**
10. **Event Photography**
11. **Videography**
12. **Floral & Centerpieces**
13. **Balloon Decor**
14. **Theme Styling**
15. **Games & Activities**
16. **Face Painting & Crafts**
17. **Specialty Attractions**
18. **Venue Services**
19. **Setup & Breakdown**

---

## Equipment Categories

The following categories are available for **Equipment** listings:

1. **Tables & Seating**
2. **Linens & Tableware**
3. **Tents & Canopies**
4. **Sound & AV Equipment**
5. **Staging & Flooring**
6. **Photo Booths**
7. **Lighting & Ambiance**
8. **Backdrops & Props**
9. **Bounce Houses & Inflatables**

---

## Package Categories

The following categories are available for **Package** listings (includes all service and equipment categories):

### Service Categories in Packages:

1. **DJs & Music**
2. **Live Bands**
3. **Performers & Artists**
4. **Karaoke & Interactive**
5. **Full Service Catering**
6. **Catering**
7. **Dessert Tables**
8. **Bar Services**
9. **Specialty Beverages**
10. **Event Photography**
11. **Videography**
12. **Photo Booths**
13. **Floral & Centerpieces**
14. **Balloon Decor**
15. **Lighting & Ambiance**
16. **Backdrops & Props**
17. **Theme Styling**
18. **Bounce Houses & Inflatables**
19. **Games & Activities**
20. **Face Painting & Crafts**
21. **Specialty Attractions**
22. **Venue Services**
23. **Setup & Breakdown**

### Equipment Categories in Packages:

24. **Tables & Seating**
25. **Linens & Tableware**
26. **Tents & Canopies**
27. **Sound & AV Equipment**
28. **Staging & Flooring**

---

## Rate Type Logic

Categories are assigned to one of six rate type configurations:

### Rate Type Definitions

- **`PER_HEAD_ONLY`**: Category must use per-head pricing only
- **`HOURLY_ONLY`**: Category must use hourly pricing only
- **`FIXED_ONLY`**: Category must use fixed pricing only (no rate type selection shown)
- **`FIXED_OR_HOURLY`**: Category supports both fixed and hourly pricing (user selectable)
- **`HOURLY_OR_PER_HEAD`**: Category supports both hourly and per-head pricing (user selectable)
- **`PACKAGE_MIXED`**: Package listings use fixed pricing by default (no rate type selection shown)

### Per-Head Only Categories

These categories **must** use per-head pricing:

**Services:**

- **Full Service Catering**
- **Specialty Beverages**
- **Setup & Breakdown**

**Equipment:**

- **Tables & Seating** (uses per-item pricing - see Equipment Per-Item Pricing section)
- **Linens & Tableware** (uses per-item pricing - see Equipment Per-Item Pricing section)
- **Tents & Canopies** (uses per-item pricing - see Equipment Per-Item Pricing section)
- **Sound & AV Equipment** (uses per-item pricing - see Equipment Per-Item Pricing section)
- **Staging & Flooring** (uses per-item pricing - see Equipment Per-Item Pricing section)

### Hourly Only Categories

These categories **must** use hourly pricing:

**Services:**

- **DJs & Music**
- **Live Bands**
- **Performers & Artists**
- **Karaoke & Interactive**
- **Bar Services**
- **Event Photography**
- **Videography**
- **Face Painting & Crafts**
- **Floral & Centerpieces**

**Equipment:**

- **Photo Booths**
- **Bounce Houses & Inflatables**

### Fixed Only Categories

These categories **must** use fixed pricing (no rate type selection shown):

- **Balloon Decor**
- **Theme Styling**

**Behavior:**

- Fixed price field is shown directly
- No rate type selection radio buttons
- Hours fields are hidden

### Fixed or Hourly Categories

These categories allow **user selection** between fixed and hourly pricing:

- **Venue Services**

**Behavior:**

- Rate type selection radio buttons are shown
- User selects between "Fixed Rate" and "Hourly Rate"
- Selected rate type determines which price field is shown

### Hourly or Per-Head Categories

These categories allow **user selection** between hourly and per-head pricing:

- **Catering**

**Behavior:**

- Rate type selection radio buttons are shown
- User selects between "Hourly Rate" and "Per Head Rate"
- Selected rate type determines which price field is shown

### Package Logic

**All Package listings** use `PACKAGE_MIXED` logic, but with special behavior:

- **Rate type defaults to `'fixed'`** automatically
- **Rate type selection field is hidden** (no radio buttons shown)
- Fixed price field is shown directly
- Users cannot change the rate type (always fixed)

### Default Behavior

For Service categories not explicitly listed above, the default rate type is **`HOURLY_ONLY`**.

---

## Equipment Per-Item Pricing

Certain equipment categories use **per-item pricing** with **two separate price fields** instead of a single per-head field:

### Tables & Seating

**Fields:**

- `pricePerTable` - Price Per Table
- `pricePerSeating` - Price Per Seating

**Behavior:**

- Both fields are required
- Hours fields are hidden

### Linens & Tableware

**Fields:**

- `pricePerTableLinens` - Price Per Table
- `pricePerPersonLinens` - Price Per Linens

**Behavior:**

- Both fields are required
- Hours fields are hidden

### Tents & Canopies

**Fields:**

- `pricePerTent` - Price Per Tent
- `pricePerCanopy` - Price Per Canopy

**Behavior:**

- Both fields are required
- Hours fields are hidden

### Sound & AV Equipment

**Fields:**

- `pricePerSpeaker` - Price Per Speaker
- `pricePerMicrophone` - Price Per Microphone

**Behavior:**

- Both fields are required
- Hours fields are hidden

### Staging & Flooring

**Fields:**

- `pricePerStage` - Price Per Stage
- `pricePerFlooring` - Price Per Flooring

**Behavior:**

- Both fields are required
- Hours fields are hidden

---

## Service Location Logic

Service location options determine where the service/equipment will be provided. The available options are:

- **`AT_VENDOR_LOCATION`**: Service provided at vendor's location
- **`CUSTOMER_LOCATION`**: Service provided at customer's location (auto-set for some Service categories)
- **`PICKUP_ONLY`**: Customer pickup only
- **`DELIVERY_ONLY`**: Vendor delivery only
- **`PICKUP_AND_DELIVERY`**: Both pickup and delivery options available

### Service Location by Listing Type

#### Services (General)

**Available Options:**

- `PICKUP_ONLY` (At Your Location)
- `DELIVERY_ONLY` (At My Location)
- `PICKUP_AND_DELIVERY` (Both Options)

**Note**: `AT_VENDOR_LOCATION` is **NOT** available as a selectable option for general services.

#### Special Service Categories (Auto-Set)

These categories **automatically set** a fixed service location and **hide** the service location radio buttons:

**Auto-set `CUSTOMER_LOCATION`:**

- **DJs & Music**
- **Live Bands**
- **Performers & Artists**
- **Karaoke & Interactive**
- **Bar Services**
- **Event Photography**
- **Videography**
- **Balloon Decor**
- **Theme Styling**
- **Games & Activities**
- **Face Painting & Crafts**
- **Setup & Breakdown**

**Auto-set `AT_VENDOR_LOCATION`:**

- **Venue Services**

**Behavior:**

- Service location field is hidden
- Value is automatically set (either `CUSTOMER_LOCATION` or `AT_VENDOR_LOCATION`)
- User cannot change this value

#### Equipment

**Available Options:**

- `PICKUP_ONLY` (Customer Pickup)
- `DELIVERY_ONLY` (Delivery)
- `PICKUP_AND_DELIVERY` (Both Options)

**Note**: `AT_VENDOR_LOCATION` is **NOT** available for equipment listings.

#### Packages

**Default behavior (non-venue categories):**

- Packages show **all four options** with radio buttons:
  - `AT_VENDOR_LOCATION`
  - `PICKUP_ONLY`
  - `DELIVERY_ONLY`
  - `PICKUP_AND_DELIVERY`

**Venue behavior:**

- If the selected package category contains the word **"venue"** (e.g. **Venue Services**), the field is still shown but:
  - Only `AT_VENDOR_LOCATION` is available
  - Value is auto-set to `AT_VENDOR_LOCATION`

---

## Summary Table

| Category                        | Listing Type | Rate Type          | Service Location         | Notes                                               |
| ------------------------------- | ------------ | ------------------ | ------------------------ | --------------------------------------------------- |
| **Full Service Catering**       | Service      | Per-Head Only      | User Selectable          | -                                                   |
| **Catering**                    | Service      | Hourly or Per-Head | User Selectable          | User selects rate type                              |
| **Specialty Beverages**         | Service      | Per-Head Only      | User Selectable          | -                                                   |
| **Setup & Breakdown**           | Service      | Per-Head Only      | Auto: CUSTOMER_LOCATION  | Field hidden                                        |
| **Face Painting & Crafts**      | Service      | Hourly Only        | Auto: CUSTOMER_LOCATION  | Field hidden                                        |
| **Floral & Centerpieces**       | Service      | Hourly Only        | User Selectable          | -                                                   |
| **Balloon Decor**               | Service      | Fixed Only         | Auto: CUSTOMER_LOCATION  | Fixed price shown                                   |
| **Theme Styling**               | Service      | Fixed Only         | Auto: CUSTOMER_LOCATION  | Fixed price shown                                   |
| **Venue Services**              | Service      | Fixed or Hourly    | Auto: AT_VENDOR_LOCATION | User selects rate type, field hidden                |
| **DJs & Music**                 | Service      | Hourly Only        | Auto: CUSTOMER_LOCATION  | Field hidden                                        |
| **Live Bands**                  | Service      | Hourly Only        | Auto: CUSTOMER_LOCATION  | Field hidden                                        |
| **Performers & Artists**        | Service      | Hourly Only        | Auto: CUSTOMER_LOCATION  | Field hidden                                        |
| **Karaoke & Interactive**       | Service      | Hourly Only        | Auto: CUSTOMER_LOCATION  | Field hidden                                        |
| **Bar Services**                | Service      | Hourly Only        | Auto: CUSTOMER_LOCATION  | Field hidden                                        |
| **Event Photography**           | Service      | Hourly Only        | Auto: CUSTOMER_LOCATION  | Field hidden                                        |
| **Videography**                 | Service      | Hourly Only        | Auto: CUSTOMER_LOCATION  | Field hidden                                        |
| **Tables & Seating**            | Equipment    | Per-Item Pricing   | User Selectable          | 2 fields: pricePerTable, pricePerSeating            |
| **Linens & Tableware**          | Equipment    | Per-Item Pricing   | User Selectable          | 2 fields: pricePerTableLinens, pricePerPersonLinens |
| **Tents & Canopies**            | Equipment    | Per-Item Pricing   | User Selectable          | 2 fields: pricePerTent, pricePerCanopy              |
| **Sound & AV Equipment**        | Equipment    | Per-Item Pricing   | User Selectable          | 2 fields: pricePerSpeaker, pricePerMicrophone       |
| **Staging & Flooring**          | Equipment    | Per-Item Pricing   | User Selectable          | 2 fields: pricePerStage, pricePerFlooring           |
| **Photo Booths**                | Equipment    | Hourly Only        | User Selectable          | -                                                   |
| **Bounce Houses & Inflatables** | Equipment    | Hourly Only        | User Selectable          | -                                                   |
| **All Package Categories**      | Package      | Fixed (Default)    | User Selectable          | No rate type selection, defaults to fixed           |

---

## Implementation Notes

### Rate Type Selection

- Categories with `FIXED_OR_HOURLY` or `HOURLY_OR_PER_HEAD` require users to select a rate type before entering pricing
- Categories with `FIXED_ONLY` show the fixed price field directly without selection
- **Packages** default to fixed rate and do not show rate type selection
- The selected rate type determines which price field is shown:
  - **Hourly**: Shows `pricePerHour` field
  - **Fixed**: Shows `fixedPrice` field
  - **Per-Head**: Shows `pricePerHead` field (or per-item fields for equipment)

### Service Location Auto-Set

- When a category requires auto-setting service location, the value is set immediately upon category selection
- The field is completely hidden from the UI (not just disabled)
- This happens in the `CreateListingForm` component via a `useEffect` hook

### Equipment Per-Item Pricing

- Equipment categories with per-item pricing show **two separate price fields** instead of a single `pricePerHead` field
- Both fields are required and validated
- The `pricePerHead` field is hidden for these categories
- Grid layout adjusts to accommodate the per-item fields

### Package Default Behavior

- Packages automatically default to `rateType: 'fixed'` in default values
- A `useEffect` hook ensures `rateType` is set to `'fixed'` when listing type is Package
- Rate type selection field is hidden (returns `false` from `requiresRateTypeSelection` for packages)
- Fixed price field is shown directly

---

## Category Rate Type Function

The `getCategoryRateType(category: string, listingType: LISTING_TYPE)` function determines the rate type:

1. **Packages**: Always returns `PACKAGE_MIXED` (but defaults to fixed, no selection shown)
2. **Equipment**: Checks specific equipment categories first
   - Per-item equipment categories return `PER_HEAD_ONLY`
   - Hourly equipment categories return `HOURLY_ONLY`
3. **Per-Head Categories**: Returns `PER_HEAD_ONLY` if category is in `PER_HEAD_ONLY_CATEGORIES`
4. **Hourly Categories**: Returns `HOURLY_ONLY` if category is in `HOURLY_ONLY_CATEGORIES`
5. **Fixed Only**: Returns `FIXED_ONLY` if category is in `FIXED_ONLY_CATEGORIES`
6. **Fixed or Hourly**: Returns `FIXED_OR_HOURLY` if category is in `FIXED_OR_HOURLY_CATEGORIES`
7. **Hourly or Per-Head**: Returns `HOURLY_OR_PER_HEAD` if category is in `HOURLY_OR_PER_HEAD_CATEGORIES`
8. **Default**: Returns `HOURLY_ONLY` for services

---

## Service Location Options Function

The `getServiceLocationOptions(listingType: LISTING_TYPE, category?: string)` function determines:

1. **Available options** for the service location radio buttons
2. **Whether the field should be visible** (`shouldShowField`)
3. **Auto-set value** (if applicable) (`autoSetValue`)

**Logic Flow:**

1. Check if Service category requires auto-set to `CUSTOMER_LOCATION` → Hide field, auto-set `CUSTOMER_LOCATION`
2. Check if Service category requires auto-set to `AT_VENDOR_LOCATION` (Venue Services) → Hide field, auto-set `AT_VENDOR_LOCATION`
3. Check if Service → Show 3 options (pickup/delivery/both; no vendor/customer special option)
4. Check if Equipment → Show 3 options (pickup/delivery/both)
5. Check if Package venue category → Show only `AT_VENDOR_LOCATION` and auto-set value
6. Check if Package → Show all 4 options

---

## Rate Type Selection Function

The `requiresRateTypeSelection(category: string, listingType: LISTING_TYPE)` function determines if rate type selection should be shown:

1. **Packages**: Always returns `false` (no selection shown, defaults to fixed)
2. **Fixed or Hourly Categories**: Returns `true` (show selection)
3. **Hourly or Per-Head Categories**: Returns `true` (show selection)
4. **All other categories**: Returns `false` (no selection shown)

---

## Field Visibility Rules

### Price Fields

- **`pricePerHour`**: Shows for hourly-only categories or when hourly is selected
- **`pricePerHead`**: Shows for per-head-only categories (non-equipment) or when perHead is selected
- **`fixedPrice`**: Shows for fixed-only categories or when fixed is selected
- **Per-item fields**: Show for equipment categories with per-item pricing (Tables & Seating, etc.)

### Hours Fields

- **`minimumHours`** and **`maximumHours`**:
  - Hidden for per-head-only categories
  - Hidden for fixed-only categories
  - Hidden when perHead is selected for hourly-or-per-head categories
  - Shown for hourly-only categories
  - Shown when hourly is selected for selectable categories

### Initial Quantity Field

The `initialQuantity` field has been **removed** from the listing form.

---

## Booking Modal Logic

The booking modal form is dynamic and is generated from the listing data:

### Address Field

- A **single** `address` field is shown only when the listing `deliveryOptions` is:
  - `CUSTOMER_LOCATION`, or
  - `DELIVERY_ONLY`, or
  - `PICKUP_AND_DELIVERY`

### Pricing Calculation

- **Fixed**: uses `fixedPrice` (fallback to `rate`)
- **Hourly**: uses `pricePerHour` (fallback to `rate`) × selected duration hours
- **Per-head**: uses `pricePerHead` (fallback to `rate`) × selected heads
- **Equipment per-item** (Tables & Seating, Linens & Tableware, Tents & Canopies, Sound & AV Equipment, Staging & Flooring):
  - user enters two quantities (e.g., tables + seatings)
  - total is the **sum** of each item subtotal
  - booking summary shows line-items for both fields
