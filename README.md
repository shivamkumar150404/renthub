# RentHub — Apartment Rental Marketplace

RentHub is a frontend-only apartment rental marketplace built with **Angular 22**, **TypeScript**, **SCSS**, **Reactive Forms**, **Angular Router**, and **Angular Signals**, faithfully following the RentHub assignment wireframes and specifications.

> **Security Note:** Authentication and authorization are simulated on the frontend using `localStorage` for demonstration purposes only and are **not** production-grade security.

---

## Links

- **GitHub Repository:** https://github.com/shivamkumar150404/renthub
- **Deployed Application URL:** _Pending manual Vercel deployment (connect repo on Vercel to deploy)_

---

## Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Landlord** | `landlord@renthub.demo` | `Password@123` |
| **Tenant** | `tenant@renthub.demo` | `Password@123` |

Quick-fill buttons for both demo accounts are also available on the `/login` screen.

---

## Features Implemented

### Core Screens & Flows
1. **Home Page (`/`):**
   - Sticky horizontal **Navbar** with role-aware navigation and responsive mobile menu.
   - **Featured Listings Carousel** in a two-column layout (large property image with Previous/Next arrows on the left; title, description, View Details, and Mark as Favourite on the right).
   - **All Listings** 3-column responsive grid with **Search** (title, city, address, keywords), **Filters** (min/max rent, property type, bedrooms, furnishing, lease type, amenities, Clear Filters), **Sorting** (Newest, Oldest, Price Low-to-High, Price High-to-Low), and **Pagination**.
2. **Login & Register (`/login`, `/register`):**
   - Vertically stacked Login and Register forms on a single screen with full Reactive Forms validation, unique email check, password confirmation, and Landlord/Tenant role selection.
3. **Create & Edit Listing (`/create-listing`, `/edit-listing/:id`):**
   - Protected by `landlordGuard`.
   - Two-column form layout matching the wireframe: Property Type & Building Name, Shared Property radios, Location (Street, City, State, Pincode), Property Details (Sq Ft, Bedrooms, Bathrooms, Lease Type), Expected Rent (Currency, Negotiable, Price Mode), Furnishing, 3-column Amenities checkboxes, Description with 1400-character counter, Contact Information, and Multi-photo upload with validation.
4. **Property Details, Inquiries & Comments (`/listings/:id`):**
   - Photo gallery, full property specifications, amenities, and landlord contact details.
   - **Send Inquiry** form with validation and persistence.
   - **Comments** section with authenticated commenting, **nested replies**, and **edit/delete** for own comments.
5. **User Dashboards:**
   - **Favourites (`/favourites`):** Per-user saved listings with empty state.
   - **My Listings (`/my-listings`):** Landlord property management with View, Edit, Delete confirmation, and Inquiry count.
   - **Inquiries (`/inquiries`):** Landlord view of tenant inquiries.
   - **Profile (`/profile`):** View role/email, update name & phone, and logout.

### Bonus Feature Implemented
- **Preview and Submit (`/preview-listing`):** Two-column summary cards (Property Type, Number of Beds, Address, Rent, Description, Amenities), full-width horizontal Photos grid, `Edit Details` back navigation preserving form state, and `Confirm and Publish` workflow.

---

## Technologies

- **Angular 22.3** (Standalone Components, Signals, `@if`/`@for` control flow, Lazy-loaded routes, Functional Route Guards)
- **TypeScript 6** & **SCSS**
- **Angular Reactive Forms**
- **Vitest** (Unit Testing)
- **Web Storage (`localStorage` & `IndexedDB`)**

---

## LocalStorage & IndexedDB Persistence

- **`localStorage`** stores structured JSON data: registered users (`renthub_users`), active session (`renthub_session_user_id`), property listings (`renthub_properties`), draft listing (`renthub_property_draft`), per-user favourites (`renthub_favourites_<userId>`), comments (`renthub_comments`), and inquiries (`renthub_inquiries`).
- **`IndexedDB` (`renthub-media-db`)** stores uploaded property photo blobs (`idb://<uuid>` references) so users can upload multiple high-resolution images without exceeding `localStorage` size limits.

---

## Local Development Commands

```bash
# Install dependencies
npm install

# Start development server (http://localhost:4200)
npm start

# Run unit tests (Vitest)
npm test -- --watch=false

# Build for production
npm run build
```

---

## Project Structure

```text
src/app/
├── core/
│   ├── guards/          # authGuard, landlordGuard
│   ├── models/          # user, property, comment, inquiry models
│   └── services/        # auth, property, favourite, comment, inquiry, storage, toast
├── features/
│   ├── auth/            # Combined Login & Register page
│   ├── favourites/      # Saved favourites page
│   ├── home/            # Featured carousel + All Listings + search/filter/sort/pagination
│   ├── inquiries/       # Landlord inquiries view
│   ├── listing-form/    # Create / Edit listing form
│   ├── my-listings/     # Landlord listing management
│   ├── not-found/       # 404 page
│   ├── preview-submit/  # Bonus Preview & Submit screen
│   ├── profile/         # User profile & logout
│   └── property-detail/ # Details, gallery, Send Inquiry, Comments & Replies
└── shared/components/   # navbar, property-card, prop-img, toast-container
```

---

## Vercel Deployment Instructions

`vercel.json` is pre-configured at the repository root with SPA route rewrites so direct URL navigation and browser refreshes work on all Angular routes:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

To deploy:
1. Log in to [Vercel](https://vercel.com) and click **Add New Project**.
2. Import the GitHub repository `https://github.com/shivamkumar150404/renthub`.
3. Vercel will auto-detect **Angular**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist/renthub/browser`
4. Click **Deploy**.
