# Shra Art — Design System & Full-Stack Architecture

> **Tagline:** *"Made with Love, Gifted with Emotions"*
> **Domain:** Handmade Gifts, Customized Gifts, Artistic Bouquets, Photo Frames, Gift Hampers, Birthday Cards & Personalized Keepsakes (India — INR ₹)

---

## 1. Visual Design System

### 1.1 Pastel Color Palette
| Token | Hex | Role |
|---|---|---|
| `--cream-bg` | `#FFF9F5` | Primary page canvas |
| `--cream-soft` | `#FDF2EB` | Secondary section backgrounds & subtle cards |
| `--blush-100` | `#FCE8EE` | Pill badges, hover highlights, category backdrops |
| `--blush-200` | `#F8D7E0` | Soft borders, pastel surfaces |
| `--blush-400` | `#E89AB0` | Secondary decorative accents |
| `--rose-accent` | `#C96B84` | Primary interactive highlights, active states |
| `--berry-deep` | `#8B3A52` | Primary CTAs, high-contrast brand accents |
| `--lavender-100` | `#F2ECFA` | New Arrivals & customization highlights |
| `--lavender-200` | `#E2D4F4` | Lavender borders, occasion chips |
| `--rose-gold` | `#B76E79` | Luxury borders, ratings, metallic highlights |
| `--rose-gold-light` | `#E3B2A6` | Gradient stops & shimmer badges |
| `--ink-primary` | `#2E2226` | Headings & primary copy |
| `--ink-secondary` | `#635057` | Body copy |
| `--ink-muted` | `#96838A` | Captions, metadata |

### 1.2 Typography
- **Display Serif:** `Cormorant Garamond` / `Playfair Display` (editorial elegance for hero headlines, section titles, and quotes)
- **UI Sans:** `Plus Jakarta Sans` (clean readability for product cards, prices, filters, forms, and admin tables)

### 1.3 Surface & Motion Language
- Rounded cards (`16px`–`24px` radius) with subtle hairline rose-gold/blush borders (`rgba(183, 110, 121, 0.18)`)
- Soft diffused shadow (`0 10px 30px -10px rgba(139, 58, 82, 0.12)`)
- Smooth image zoom (`scale(1.04)`) and gentle lift (`-4px`) on product card hover

---

## 2. Project Structure

```text
shra-art/
├── DESIGN.md                  # UI Design System & Architecture spec
├── README.md                  # Setup, environment, and deployment guide
├── web/                       # Next.js 15 App Router Website + REST API + SQLite
│   ├── data/                  # SQLite database (shra-art.db)
│   ├── public/
│   │   ├── images/            # Brand & generated studio product photography
│   │   └── uploads/           # Customer custom photos & admin product uploads
│   └── src/
│       ├── app/               # Website pages, Admin panel & /api/* endpoints
│       ├── components/        # Navbar, Footer, ProductCard, QuickView, CartDrawer, etc.
│       └── lib/               # SQLite DB, seed catalog, auth, Razorpay helpers, types
└── mobile/                    # React Native (Expo Router) Mobile Application
    ├── app/                   # Splash, (tabs) [Home, Categories, Wishlist, Cart, Profile], Product, Checkout, Orders
    ├── components/            # Mobile UI components matching the Shra Art pastel theme
    └── lib/                   # Shared API client, state context, push notification helper
```

---

## 3. Core Categories & Subcategories (6 Categories, 62 Subcategories)
1. **Bouquets** (10 subcategories): Handmade Paper Bouquets, Money Bouquets, Chocolate Bouquets, Rose Bouquets, Crochet Bouquets, Birthday Bouquets, Anniversary Bouquets, Customized Bouquets, Mini Bouquets, Premium Bouquets.
2. **Photo Frames** (10 subcategories): Customized Photo Frames, Couple Photo Frames, Birthday Photo Frames, Anniversary Photo Frames, Best Friend Photo Frames, Collage Photo Frames, LED Photo Frames, Spotify Photo Frames, Scrapbook Photo Frames, Polaroid Photo Frames.
3. **Box Gifts & Gift Hampers** (10 subcategories): Birthday Gift Boxes, Surprise Gift Boxes, Chocolate Gift Boxes, Couple Gift Boxes, Anniversary Gift Boxes, Customized Gift Boxes, Luxury Gift Boxes, Mini Gift Boxes, Explosion Gift Boxes, Photo Memory Boxes.
4. **Birthday Cards** (10 subcategories): Handmade Birthday Cards, Customized Birthday Cards, Pop-Up Birthday Cards, 3D Birthday Cards, Photo Birthday Cards, Best Friend Birthday Cards, Romantic Birthday Cards, Kids Birthday Cards, Mini Birthday Cards, Premium Birthday Cards.
5. **Other Gift Hampers** (10 subcategories): Anniversary Hampers, Valentine's Day Hampers, Friendship Hampers, Couple Hampers, Wedding Hampers, Festive Hampers, Chocolate Hampers, Self-Care Hampers, Luxury Hampers, Customized Hampers.
6. **More Gifts** (12 subcategories): Scrapbooks, Explosion Boxes, Miniature Gifts, Handmade Jewelry, Resin Art Gifts, Crochet Gifts, Customized Keychains, Personalized Mugs, Memory Albums, Love Letters, Surprise Gifts, DIY Gift Kits.

---

## 4. Database & API Architecture
- **Database:** SQLite (`node:sqlite` `DatabaseSync`) with normalized tables for `users`, `addresses`, `categories`, `subcategories`, `products`, `wishlist`, `cart_items`, `orders`, `order_items`, `coupons`, `reviews`, `banners`, `notifications`.
- **Auth:** JWT (HTTP-only cookie on web + Bearer token for mobile) + Google Sign-In endpoint (supports real Google ID token verification when `GOOGLE_CLIENT_ID` is configured, plus one-click demo/OAuth flow).
- **Payments:** Razorpay Orders API + HMAC-SHA256 verification (`/api/payments/razorpay/order` & `/api/payments/razorpay/verify`) with full UPI, Card, Net Banking, and Cash on Delivery (COD) toggle support.
- **Image Storage:** Secure `/api/upload` endpoint storing validated images (`png`, `jpg`, `webp`) in `public/uploads/` for both admin product uploads and customer personalization photos.
