# Shra Art — Handmade Gifts E-Commerce Website & Mobile App

> **Tagline:** *"Made with Love, Gifted with Emotions"*  
> **Managed by:** Shraddha Sutar  
> **Studio Contact / WhatsApp:** +91 8830218613  
> **Instagram:** [@shra_art_1610](https://www.instagram.com/shra_art_1610/)

A full-stack handmade gifting website (**Next.js 15 + React 19 + Tailwind CSS + SQLite**) and companion mobile application (**React Native + Expo Router**) built for **Shra Art**.

## Project Structure

- `web/` — Next.js App Router storefront featuring a Flipkart-style top search bar, 7-domain horizontal taskbar (`1. Bouquets` to `7. Other`), 39 customizable subcategories, Instagram gallery (`/instagram`), user accounts, custom order request flow, SQLite backend (`web/data/shra-art.db`), and Owner Admin Dashboard (`/admin`).
- `mobile/` — React Native (Expo Router) app matching the 7 gift domains, bottom tab navigation (`Home | Categories | Wishlist | Cart | Profile`), photo upload personalization, and order tracking.
- `DESIGN.md` — Soft pastel palette tokens and visual architecture reference.

## 7 Gift Domains

1. **Bouquets**: A. Photos + Cadbury Bouquet · B. Chocolate Bouquet · C. Cosmetics Bouquet · D. Cloth Bouquet · E. Rose Bouquet · F. Shoes Bouquet · G. Watch Bouquet · H. Baby Bouquet · I. Mini Bouquet · J. Customized Bouquet
2. **Box Gift Hamper**: A. Box Hamper for Male · B. Box Hamper for Female · C. Chocolate Overloaded Hamper · D. Mini Hamper · E. Customized Hamper
3. **Birthday Cards**: A. Heart Card · B. Booklet · C. Square Card · D. Mini Card · E. Customized Cards
4. **Photo Frame**: A. Normal Frame · B. Friends Photo Frame · C. Couple Photo Frame · D. Mini Cards · E. Customized Photo Frame
5. **Pipe Cleaner Items**: A. Bouquets · B. Flowers · C. Key Chains · D. Home Decor · E. Accessories · F. Customized Items
6. **Combo**: A. Rakshabandhan Combo · B. Friendship Day Combo · C. Customized Combo
7. **Other**: A. Mobile Cover Sticker · B. Mini Bouquet · C. Mini Gift Hamper · D. Polaroids Photos · E. Decorative Box

## Quick Start

### 1. Website & Backend API
```bash
cd web
npm install
npm run dev
```
Open `http://localhost:3000`. The local SQLite database (`web/data/shra-art.db`) initializes and seeds automatically on first request.

### 2. Mobile App (Expo)
```bash
cd mobile
npm install --legacy-peer-deps
npx expo start
```
Configure `EXPO_PUBLIC_API_URL` in `mobile/.env` to point to your web server URL when running on a physical device.

## GitHub Repository
- **Remote:** `https://github.com/shraddhasutar01ich-ux/Shra-Art.git`
- **Owner Account:** `shraddhasutar01ich-ux` (`shraddhasutar01ich@gmail.com`)
