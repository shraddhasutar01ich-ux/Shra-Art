import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
} from "./catalog-data";
import { hashPassword } from "./auth";
import type {
  Address,
  AppNotification,
  Banner,
  Category,
  ContactMessage,
  Coupon,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  Review,
  ShippingAddress,
  StoreSettings,
  Subcategory,
  User,
} from "./types";

function resolveDataDir(): string {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), "shra-art-data");
  }
  const localDir = path.join(process.cwd(), "data");
  try {
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
    return localDir;
  } catch {
    return path.join(os.tmpdir(), "shra-art-data");
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __shraArtDb: DatabaseSync | undefined;
  // eslint-disable-next-line no-var
  var __shraArtIgSynced: boolean | undefined;
}

function plain<T>(row: unknown): T {
  if (!row || typeof row !== "object") return row as T;
  return Object.assign({}, row) as T;
}

function safeParseArray(json: string | null | undefined, fallback: string[] = []): string[] {
  if (!json) return fallback;
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function getDb(): DatabaseSync {
  if (globalThis.__shraArtDb) {
    if (!globalThis.__shraArtIgSynced) {
      syncInstagramCatalog(globalThis.__shraArtDb);
      globalThis.__shraArtIgSynced = true;
    }
    return globalThis.__shraArtDb;
  }

  const dataDir = resolveDataDir();
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, "shra-art.db");

  const db = new DatabaseSync(dbPath);
  try {
    db.exec("PRAGMA busy_timeout = 10000;");
    db.exec("PRAGMA journal_mode = WAL;");
  } catch {
    // Fallback gracefully on serverless /tmp mounts that disallow WAL
  }
  db.exec("PRAGMA foreign_keys = ON;");

  initializeSchema(db);
  seedDatabaseIfEmpty(db);
  syncInstagramCatalog(db);

  globalThis.__shraArtDb = db;
  globalThis.__shraArtIgSynced = true;
  return db;
}

function initializeSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT,
      phone TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'customer',
      google_id TEXT,
      avatar_url TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      line1 TEXT NOT NULL,
      line2 TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      label TEXT NOT NULL DEFAULT 'Home',
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT 'Gift',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS subcategories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      sku TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      short_description TEXT NOT NULL DEFAULT '',
      category_id INTEGER NOT NULL REFERENCES categories(id),
      subcategory_id INTEGER NOT NULL REFERENCES subcategories(id),
      price_inr REAL NOT NULL,
      discount_price_inr REAL,
      stock INTEGER NOT NULL DEFAULT 10,
      images_json TEXT NOT NULL DEFAULT '[]',
      sizes_json TEXT NOT NULL DEFAULT '["Standard"]',
      colors_json TEXT NOT NULL DEFAULT '["Blush Pink"]',
      occasions_json TEXT NOT NULL DEFAULT '["Birthday"]',
      is_customizable INTEGER NOT NULL DEFAULT 1,
      allow_photo_upload INTEGER NOT NULL DEFAULT 1,
      custom_prompt_label TEXT NOT NULL DEFAULT 'Name / Text on Gift',
      is_best_seller INTEGER NOT NULL DEFAULT 0,
      is_new_arrival INTEGER NOT NULL DEFAULT 0,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      rating_avg REAL NOT NULL DEFAULT 4.8,
      rating_count INTEGER NOT NULL DEFAULT 10,
      prep_days INTEGER NOT NULL DEFAULT 2,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS wishlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      quantity INTEGER NOT NULL DEFAULT 1,
      selected_size TEXT NOT NULL DEFAULT '',
      selected_color TEXT NOT NULL DEFAULT '',
      occasion TEXT NOT NULL DEFAULT '',
      custom_text TEXT NOT NULL DEFAULT '',
      custom_message TEXT NOT NULL DEFAULT '',
      custom_photo_url TEXT NOT NULL DEFAULT '',
      delivery_date TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      discount_type TEXT NOT NULL DEFAULT 'percent',
      discount_value REAL NOT NULL,
      min_order_inr REAL NOT NULL DEFAULT 0,
      max_discount_inr REAL,
      is_active INTEGER NOT NULL DEFAULT 1,
      expires_at TEXT,
      used_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      shipping_address_json TEXT NOT NULL,
      subtotal_inr REAL NOT NULL,
      discount_inr REAL NOT NULL DEFAULT 0,
      shipping_inr REAL NOT NULL DEFAULT 0,
      total_inr REAL NOT NULL,
      coupon_code TEXT NOT NULL DEFAULT '',
      payment_method TEXT NOT NULL DEFAULT 'razorpay',
      payment_status TEXT NOT NULL DEFAULT 'pending',
      razorpay_order_id TEXT NOT NULL DEFAULT '',
      razorpay_payment_id TEXT NOT NULL DEFAULT '',
      order_status TEXT NOT NULL DEFAULT 'Placed',
      tracking_number TEXT NOT NULL DEFAULT '',
      cancellation_reason TEXT NOT NULL DEFAULT '',
      cancellation_status TEXT NOT NULL DEFAULT 'none',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      product_name TEXT NOT NULL,
      product_image TEXT NOT NULL,
      unit_price_inr REAL NOT NULL,
      quantity INTEGER NOT NULL,
      selected_size TEXT NOT NULL DEFAULT '',
      selected_color TEXT NOT NULL DEFAULT '',
      occasion TEXT NOT NULL DEFAULT '',
      custom_text TEXT NOT NULL DEFAULT '',
      custom_message TEXT NOT NULL DEFAULT '',
      custom_photo_url TEXT NOT NULL DEFAULT '',
      delivery_date TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      author_name TEXT NOT NULL,
      author_city TEXT NOT NULL DEFAULT '',
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      photo_url TEXT NOT NULL DEFAULT '',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_approved INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      cta_text TEXT NOT NULL DEFAULT 'Shop Now',
      cta_link TEXT NOT NULL DEFAULT '/shop',
      image_url TEXT NOT NULL,
      badge_text TEXT NOT NULL DEFAULT 'Made with Love',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'order',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS push_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      token TEXT NOT NULL UNIQUE,
      platform TEXT NOT NULL DEFAULT 'expo',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      occasion TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

function seedDatabaseIfEmpty(db: DatabaseSync) {
  const preCount = (db.prepare("SELECT COUNT(*) as c FROM categories").get() as { c: number }).c;
  if (preCount > 0) return;

  db.exec("BEGIN IMMEDIATE;");
  try {
    const catCount = (db.prepare("SELECT COUNT(*) as c FROM categories").get() as { c: number }).c;
    if (catCount > 0) {
      db.exec("COMMIT;");
      return;
    }

    const insertUser = db.prepare(
      `INSERT OR IGNORE INTO users (name, email, password_hash, phone, role, avatar_url) VALUES (?, ?, ?, ?, ?, ?)`
    );
    insertUser.run(
      "Shraddha Sutar (Owner)",
      "admin@shraart.in",
      hashPassword("ShraAdmin@2026"),
      "+91 8830218613",
      "admin",
      ""
    );
    insertUser.run(
      "Priya Sharma",
      "priya@example.com",
      hashPassword("ShraLove@2026"),
      "+91 98765 43210",
      "customer",
      ""
    );
    const custRow = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get("priya@example.com") as { id: number };
    const customerId = Number(custRow.id);

  db.prepare(
    `INSERT INTO addresses (user_id, full_name, phone, line1, line2, city, state, pincode, label, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
  ).run(
    customerId,
    "Priya Sharma",
    "+91 98765 43210",
    "402 Rose Villa, Pali Hill Road",
    "Bandra West",
    "Mumbai",
    "Maharashtra",
    "400050",
    "Home"
  );

  // Store defaults
  const insertSetting = db.prepare(`INSERT OR REPLACE INTO store_settings (key, value) VALUES (?, ?)`);
  insertSetting.run("cod_enabled", "true");
  insertSetting.run("free_shipping_threshold", "1499");
  insertSetting.run("shipping_charge_inr", "79");
  insertSetting.run("instagram_handle", "@shra_art_1610");
  insertSetting.run("support_phone", "+91 8830218613");
  insertSetting.run("support_email", "hello@shraart.in");
  insertSetting.run("catalog_version_v3", "1");

  // Categories & Subcategories
  const insertCategory = db.prepare(
    `INSERT OR IGNORE INTO categories (name, slug, description, image_url, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?)`
  );
  const insertSubcategory = db.prepare(
    `INSERT OR IGNORE INTO subcategories (category_id, name, slug, description, sort_order) VALUES (?, ?, ?, ?, ?)`
  );

  const catSlugToId = new Map<string, number>();
  const subSlugToId = new Map<string, number>();

  for (const cat of SEED_CATEGORIES) {
    insertCategory.run(
      cat.name,
      cat.slug,
      cat.description,
      cat.image_url,
      cat.icon,
      cat.sort_order
    );
    const catRow = db.prepare("SELECT id FROM categories WHERE slug = ?").get(cat.slug) as { id: number };
    const catId = Number(catRow.id);
    catSlugToId.set(cat.slug, catId);

    cat.subcategories.forEach((sub, idx) => {
      insertSubcategory.run(catId, sub.name, sub.slug, sub.description, idx + 1);
      const subRow = db.prepare("SELECT id FROM subcategories WHERE slug = ?").get(sub.slug) as { id: number };
      subSlugToId.set(sub.slug, Number(subRow.id));
    });
  }

  // Products
  const insertProduct = db.prepare(
    `INSERT OR IGNORE INTO products (
      name, slug, sku, description, short_description, category_id, subcategory_id,
      price_inr, discount_price_inr, stock, images_json, sizes_json, colors_json, occasions_json,
      is_customizable, allow_photo_upload, custom_prompt_label, is_best_seller, is_new_arrival,
      is_featured, rating_avg, rating_count, prep_days
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const prodSlugToId = new Map<string, number>();
  for (const p of SEED_PRODUCTS) {
    const catId = catSlugToId.get(p.categorySlug) ?? 1;
    const subId = subSlugToId.get(p.subcategorySlug) ?? 1;
    insertProduct.run(
      p.name,
      p.slug,
      p.sku,
      p.description,
      p.short_description,
      catId,
      subId,
      p.price_inr,
      p.discount_price_inr,
      p.stock,
      JSON.stringify(p.images),
      JSON.stringify(p.sizes),
      JSON.stringify(p.colors),
      JSON.stringify(p.occasions),
      p.is_customizable ? 1 : 0,
      p.allow_photo_upload ? 1 : 0,
      p.custom_prompt_label,
      p.is_best_seller ? 1 : 0,
      p.is_new_arrival ? 1 : 0,
      p.is_featured ? 1 : 0,
      p.rating_avg,
      p.rating_count,
      p.prep_days
    );
    const prodRow = db.prepare("SELECT id FROM products WHERE slug = ?").get(p.slug) as { id: number } | undefined;
    if (prodRow) prodSlugToId.set(p.slug, Number(prodRow.id));
  }

  // Coupons
  const insertCoupon = db.prepare(
    `INSERT OR IGNORE INTO coupons (code, description, discount_type, discount_value, min_order_inr, max_discount_inr, is_active, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const c of SEED_COUPONS) {
    insertCoupon.run(
      c.code,
      c.description,
      c.discount_type,
      c.discount_value,
      c.min_order_inr,
      c.max_discount_inr,
      c.is_active ? 1 : 0,
      c.expires_at
    );
  }

  // Banners
  const insertBanner = db.prepare(
    `INSERT INTO banners (title, subtitle, cta_text, cta_link, image_url, badge_text, is_active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const b of SEED_BANNERS) {
    insertBanner.run(
      b.title,
      b.subtitle,
      b.cta_text,
      b.cta_link,
      b.image_url,
      b.badge_text,
      b.is_active ? 1 : 0,
      b.sort_order
    );
  }

  // Reviews
  const insertReview = db.prepare(
    `INSERT INTO reviews (product_id, author_name, author_city, rating, comment, photo_url, is_featured, is_approved)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
  );
  for (const r of SEED_REVIEWS) {
    const productId = prodSlugToId.get(r.productSlug) ?? null;
    insertReview.run(
      productId,
      r.author_name,
      r.author_city,
      r.rating,
      r.comment,
      r.photo_url,
      r.is_featured ? 1 : 0
    );
  }

  // Seed 2 realistic past orders for Priya & Admin Analytics
  const insertOrder = db.prepare(
    `INSERT INTO orders (
      order_number, user_id, customer_name, customer_email, customer_phone,
      shipping_address_json, subtotal_inr, discount_inr, shipping_inr, total_inr,
      coupon_code, payment_method, payment_status, razorpay_order_id, razorpay_payment_id,
      order_status, tracking_number, notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertOrderItem = db.prepare(
    `INSERT INTO order_items (
      order_id, product_id, product_name, product_image, unit_price_inr, quantity,
      selected_size, selected_color, occasion, custom_text, custom_message, delivery_date
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const ord1 = insertOrder.run(
    "SHRA-2026-1001",
    customerId,
    "Priya Sharma",
    "priya@example.com",
    "+91 98765 43210",
    JSON.stringify({
      full_name: "Priya Sharma",
      phone: "+91 98765 43210",
      line1: "402 Rose Villa, Pali Hill Road",
      line2: "Bandra West",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400050",
    }),
    499,
    50,
    0,
    449,
    "SHRA10",
    "razorpay",
    "paid",
    "order_shra_demo1",
    "pay_shra_demo1",
    "Delivered",
    "DELHIVERY-SHRA8812",
    "Please wrap with extra pink ribbon",
    "2026-11-24 11:20:00"
  );
  insertOrderItem.run(
    Number(ord1.lastInsertRowid),
    prodSlugToId.get("pink-pipe-cleaner-lily-pastel-bouquet") ?? 1,
    "Pink Pipe-Cleaner Lily & Pastel Ribbon Bouquet",
    "/images/instagram/post-02.jpg",
    599,
    1,
    "Single Lily + 3 Mini Blooms",
    "Blush Pink",
    "Birthday",
    "Happy Birthday Diya!",
    "Wishing you endless joy & blush blooms.",
    "2026-11-28"
  );

  const ord2 = insertOrder.run(
    "SHRA-2026-1002",
    customerId,
    "Priya Sharma",
    "priya@example.com",
    "+91 98765 43210",
    JSON.stringify({
      full_name: "Priya Sharma",
      phone: "+91 98765 43210",
      line1: "402 Rose Villa, Pali Hill Road",
      line2: "Bandra West",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400050",
    }),
    2748,
    200,
    0,
    2548,
    "LOVE200",
    "upi",
    "paid",
    "order_shra_demo2",
    "pay_shra_demo2",
    "Crafting",
    "BLUEDART-SHRA9043",
    "",
    "2026-12-06 16:40:00"
  );
  insertOrderItem.run(
    Number(ord2.lastInsertRowid),
    prodSlugToId.get("luminous-customized-photo-frame") ?? 1,
    "Luminous Customized Photo Frame (LED Shadow Box)",
    "/images/products/cat-frame.jpg",
    0,
    1,
    "8 x 10 inch",
    "Rose Gold",
    "Anniversary",
    "Priya & Aarav • 12.12.2024",
    "Two years of quiet magic.",
    "2026-12-12"
  );
  insertOrderItem.run(
    Number(ord2.lastInsertRowid),
    prodSlugToId.get("handcrafted-floral-decorative-box") ?? 1,
    "Handcrafted Floral & Ribbon Decorative Box",
    "/images/products/cat-giftbox.jpg",
    0,
    1,
    "3-Layer Classic (18 Photos)",
    "Blush Pink",
    "Anniversary",
    "Our Little Universe",
    "Every layer holds a memory.",
    "2026-12-12"
  );

    db.prepare(
      `INSERT INTO notifications (user_id, title, body, type) VALUES (?, ?, ?, ?)`
    ).run(
      customerId,
      "Your Shra Art keepsake is being handcrafted!",
      "Order SHRA-2026-1002 is currently in our studio being lovingly crafted by our artisans.",
      "order"
    );

    db.exec("COMMIT;");
  } catch (err) {
    try {
      db.exec("ROLLBACK;");
    } catch {
      // ignore rollback errors
    }
    throw err;
  }
}

function syncInstagramCatalog(db: DatabaseSync) {
  const preVer = db
    .prepare("SELECT value FROM store_settings WHERE key = 'catalog_version_v4' LIMIT 1")
    .get() as { value: string } | undefined;
  if (preVer?.value === "1") return;

  db.exec("BEGIN IMMEDIATE;");
  try {
    const ver = db
      .prepare("SELECT value FROM store_settings WHERE key = 'catalog_version_v4' LIMIT 1")
      .get() as { value: string } | undefined;
    if (ver?.value === "1") {
      db.exec("COMMIT;");
      return;
    }

    db.prepare("INSERT OR REPLACE INTO store_settings (key, value) VALUES ('instagram_handle', '@shra_art_1610')").run();
    db.prepare("INSERT OR REPLACE INTO store_settings (key, value) VALUES ('support_phone', '+91 8830218613')").run();
    db.prepare("INSERT OR REPLACE INTO store_settings (key, value) VALUES ('catalog_version_v4', '1')").run();

  const upsertCat = db.prepare(
    `INSERT INTO categories (name, slug, description, image_url, icon, sort_order)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       name = excluded.name,
       description = excluded.description,
       image_url = excluded.image_url,
       icon = excluded.icon,
       sort_order = excluded.sort_order`
  );
  const upsertSub = db.prepare(
    `INSERT INTO subcategories (category_id, name, slug, description, sort_order)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       category_id = excluded.category_id,
       name = excluded.name,
       description = excluded.description,
       sort_order = excluded.sort_order`
  );

  const catSlugToId = new Map<string, number>();
  const subSlugToId = new Map<string, number>();

  for (const cat of SEED_CATEGORIES) {
    upsertCat.run(cat.name, cat.slug, cat.description, cat.image_url, cat.icon, cat.sort_order);
    const catRow = db.prepare("SELECT id FROM categories WHERE slug = ?").get(cat.slug) as { id: number };
    const catId = Number(catRow.id);
    catSlugToId.set(cat.slug, catId);

    cat.subcategories.forEach((sub, idx) => {
      upsertSub.run(catId, sub.name, sub.slug, sub.description, idx + 1);
      const subRow = db.prepare("SELECT id FROM subcategories WHERE slug = ?").get(sub.slug) as { id: number };
      subSlugToId.set(sub.slug, Number(subRow.id));
    });
  }

  const insertProduct = db.prepare(
    `INSERT INTO products (
      name, slug, sku, description, short_description, category_id, subcategory_id,
      price_inr, discount_price_inr, stock, images_json, sizes_json, colors_json, occasions_json,
      is_customizable, allow_photo_upload, custom_prompt_label, is_best_seller, is_new_arrival,
      is_featured, rating_avg, rating_count, prep_days
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      sku = excluded.sku,
      description = excluded.description,
      short_description = excluded.short_description,
      category_id = excluded.category_id,
      subcategory_id = excluded.subcategory_id,
      price_inr = excluded.price_inr,
      discount_price_inr = excluded.discount_price_inr,
      images_json = excluded.images_json,
      sizes_json = excluded.sizes_json,
      colors_json = excluded.colors_json,
      occasions_json = excluded.occasions_json,
      is_customizable = excluded.is_customizable,
      allow_photo_upload = excluded.allow_photo_upload,
      custom_prompt_label = excluded.custom_prompt_label`
  );
  const prodSlugToId = new Map<string, number>();
  for (const p of SEED_PRODUCTS) {
    const catId = catSlugToId.get(p.categorySlug) ?? 1;
    const subId = subSlugToId.get(p.subcategorySlug) ?? 1;
    insertProduct.run(
      p.name,
      p.slug,
      p.sku,
      p.description,
      p.short_description,
      catId,
      subId,
      p.price_inr,
      p.discount_price_inr,
      p.stock,
      JSON.stringify(p.images),
      JSON.stringify(p.sizes),
      JSON.stringify(p.colors),
      JSON.stringify(p.occasions),
      p.is_customizable ? 1 : 0,
      p.allow_photo_upload ? 1 : 0,
      p.custom_prompt_label,
      p.is_best_seller ? 1 : 0,
      p.is_new_arrival ? 1 : 0,
      p.is_featured ? 1 : 0,
      p.rating_avg,
      p.rating_count,
      p.prep_days
    );
    const saved = db.prepare("SELECT id FROM products WHERE slug = ?").get(p.slug) as { id: number } | undefined;
    if (saved) prodSlugToId.set(p.slug, Number(saved.id));
  }

  db.prepare("DELETE FROM banners").run();
  const insertBanner = db.prepare(
    `INSERT INTO banners (title, subtitle, cta_text, cta_link, image_url, badge_text, is_active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const b of SEED_BANNERS) {
    insertBanner.run(b.title, b.subtitle, b.cta_text, b.cta_link, b.image_url, b.badge_text, b.is_active ? 1 : 0, b.sort_order);
  }
  db.exec("COMMIT;");
  } catch (err) {
    try {
      db.exec("ROLLBACK;");
    } catch {
      // ignore rollback errors
    }
    throw err;
  }
}

// ---------- Mappers ----------

function mapProduct(row: Record<string, unknown>): Product {
  const r = plain<Record<string, unknown>>(row);
  return {
    id: Number(r.id),
    name: String(r.name),
    slug: String(r.slug),
    sku: String(r.sku),
    description: String(r.description),
    short_description: String(r.short_description ?? ""),
    category_id: Number(r.category_id),
    subcategory_id: Number(r.subcategory_id),
    category_name: r.category_name ? String(r.category_name) : undefined,
    category_slug: r.category_slug ? String(r.category_slug) : undefined,
    subcategory_name: r.subcategory_name ? String(r.subcategory_name) : undefined,
    subcategory_slug: r.subcategory_slug ? String(r.subcategory_slug) : undefined,
    price_inr: Number(r.price_inr),
    discount_price_inr: r.discount_price_inr !== null && r.discount_price_inr !== undefined ? Number(r.discount_price_inr) : null,
    stock: Number(r.stock),
    images: safeParseArray(r.images_json as string, ["/images/products/cat-bouquet.jpg"]),
    sizes: safeParseArray(r.sizes_json as string, ["Standard"]),
    colors: safeParseArray(r.colors_json as string, ["Blush Pink"]),
    occasions: safeParseArray(r.occasions_json as string, ["Birthday"]),
    is_customizable: Boolean(r.is_customizable),
    allow_photo_upload: Boolean(r.allow_photo_upload),
    custom_prompt_label: String(r.custom_prompt_label ?? "Name / Text on Gift"),
    is_best_seller: Boolean(r.is_best_seller),
    is_new_arrival: Boolean(r.is_new_arrival),
    is_featured: Boolean(r.is_featured),
    is_active: Boolean(r.is_active),
    rating_avg: Number(r.rating_avg ?? 4.8),
    rating_count: Number(r.rating_count ?? 10),
    prep_days: Number(r.prep_days ?? 2),
    created_at: String(r.created_at),
  };
}

function mapUser(row: Record<string, unknown>): User {
  const r = plain<Record<string, unknown>>(row);
  return {
    id: Number(r.id),
    name: String(r.name),
    email: String(r.email),
    phone: String(r.phone ?? ""),
    role: r.role === "admin" ? "admin" : "customer",
    avatar_url: String(r.avatar_url ?? ""),
    is_active: Boolean(r.is_active),
    created_at: String(r.created_at),
  };
}

function mapOrder(row: Record<string, unknown>, items?: OrderItem[]): Order {
  const r = plain<Record<string, unknown>>(row);
  let shippingAddress: ShippingAddress = {
    full_name: String(r.customer_name),
    phone: String(r.customer_phone),
    line1: "",
    city: "",
    state: "",
    pincode: "",
  };
  try {
    shippingAddress = JSON.parse(String(r.shipping_address_json || "{}")) as ShippingAddress;
  } catch {
    // keep default
  }
  return {
    id: Number(r.id),
    order_number: String(r.order_number),
    user_id: r.user_id !== null && r.user_id !== undefined ? Number(r.user_id) : null,
    customer_name: String(r.customer_name),
    customer_email: String(r.customer_email),
    customer_phone: String(r.customer_phone),
    shipping_address: shippingAddress,
    subtotal_inr: Number(r.subtotal_inr),
    discount_inr: Number(r.discount_inr),
    shipping_inr: Number(r.shipping_inr),
    total_inr: Number(r.total_inr),
    coupon_code: String(r.coupon_code ?? ""),
    payment_method: String(r.payment_method) as PaymentMethod,
    payment_status: String(r.payment_status) as Order["payment_status"],
    razorpay_order_id: String(r.razorpay_order_id ?? ""),
    razorpay_payment_id: String(r.razorpay_payment_id ?? ""),
    order_status: String(r.order_status) as OrderStatus,
    tracking_number: String(r.tracking_number ?? ""),
    cancellation_reason: String(r.cancellation_reason ?? ""),
    cancellation_status: String(r.cancellation_status ?? "none") as Order["cancellation_status"],
    notes: String(r.notes ?? ""),
    created_at: String(r.created_at),
    updated_at: String(r.updated_at),
    items,
  };
}

// ---------- Query Helpers ----------

export function listCategoriesWithSubcategories(): Category[] {
  const db = getDb();
  const categories = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1) as product_count
       FROM categories c ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all() as Record<string, unknown>[];

  const subcategories = db
    .prepare(
      `SELECT s.*, (SELECT COUNT(*) FROM products p WHERE p.subcategory_id = s.id AND p.is_active = 1) as product_count
       FROM subcategories s ORDER BY s.sort_order ASC, s.id ASC`
    )
    .all() as Record<string, unknown>[];

  return categories.map((c) => {
    const cat = plain<Category>(c);
    cat.id = Number(cat.id);
    cat.sort_order = Number(cat.sort_order);
    cat.product_count = Number(cat.product_count ?? 0);
    cat.subcategories = subcategories
      .filter((s) => Number(s.category_id) === cat.id)
      .map((s) => {
        const sub = plain<Subcategory>(s);
        sub.id = Number(sub.id);
        sub.category_id = Number(sub.category_id);
        sub.sort_order = Number(sub.sort_order);
        sub.product_count = Number(sub.product_count ?? 0);
        return sub;
      });
    return cat;
  });
}

export interface ProductFilterOptions {
  search?: string;
  category?: string;
  subcategory?: string;
  occasion?: string;
  color?: string;
  customizable?: string; // "true" | "false"
  inStock?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  featured?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: "featured" | "best_seller" | "newest" | "price_asc" | "price_desc" | "rating";
  includeInactive?: boolean;
  limit?: number;
}

export function listProducts(filters: ProductFilterOptions = {}): Product[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: (string | number)[] = [];

  if (!filters.includeInactive) {
    clauses.push("p.is_active = 1");
  }
  if (filters.search?.trim()) {
    const q = `%${filters.search.trim().toLowerCase()}%`;
    clauses.push("(LOWER(p.name) LIKE ? OR LOWER(p.short_description) LIKE ? OR LOWER(p.description) LIKE ? OR LOWER(c.name) LIKE ? OR LOWER(s.name) LIKE ?)");
    params.push(q, q, q, q, q);
  }
  if (filters.category?.trim()) {
    const raw = filters.category.trim();
    const aliasMap: Record<string, string> = {
      "box-hamper": "box-gift-hamper",
      "box-gifts-and-gift-hampers": "box-gift-hamper",
      "photo-frames": "photo-frame",
      "other-gift-hampers": "combo",
      "more-gifts": "other",
    };
    const catParam = aliasMap[raw] || raw;
    clauses.push("(c.slug = ? OR CAST(c.id AS TEXT) = ?)");
    params.push(catParam, catParam);
  }
  if (filters.subcategory?.trim()) {
    const subParam = filters.subcategory.trim();
    clauses.push("(s.slug = ? OR CAST(s.id AS TEXT) = ? OR LOWER(s.name) = LOWER(?))");
    params.push(subParam, subParam, subParam);
  }
  if (filters.occasion?.trim()) {
    clauses.push("LOWER(p.occasions_json) LIKE ?");
    params.push(`%${filters.occasion.trim().toLowerCase()}%`);
  }
  if (filters.color?.trim()) {
    clauses.push("LOWER(p.colors_json) LIKE ?");
    params.push(`%${filters.color.trim().toLowerCase()}%`);
  }
  if (filters.customizable === "true") {
    clauses.push("p.is_customizable = 1");
  } else if (filters.customizable === "false") {
    clauses.push("p.is_customizable = 0");
  }
  if (filters.inStock) {
    clauses.push("p.stock > 0");
  }
  if (filters.bestSeller) {
    clauses.push("p.is_best_seller = 1");
  }
  if (filters.newArrival) {
    clauses.push("p.is_new_arrival = 1");
  }
  if (filters.featured) {
    clauses.push("p.is_featured = 1");
  }
  if (typeof filters.minPrice === "number" && Number.isFinite(filters.minPrice)) {
    clauses.push("COALESCE(p.discount_price_inr, p.price_inr) >= ?");
    params.push(filters.minPrice);
  }
  if (typeof filters.maxPrice === "number" && Number.isFinite(filters.maxPrice)) {
    clauses.push("COALESCE(p.discount_price_inr, p.price_inr) <= ?");
    params.push(filters.maxPrice);
  }

  let orderBy = "p.is_featured DESC, p.is_best_seller DESC, p.id DESC";
  switch (filters.sort) {
    case "best_seller":
      orderBy = "p.is_best_seller DESC, p.rating_count DESC";
      break;
    case "newest":
      orderBy = "p.is_new_arrival DESC, p.id DESC";
      break;
    case "price_asc":
      orderBy = "COALESCE(p.discount_price_inr, p.price_inr) ASC";
      break;
    case "price_desc":
      orderBy = "COALESCE(p.discount_price_inr, p.price_inr) DESC";
      break;
    case "rating":
      orderBy = "p.rating_avg DESC, p.rating_count DESC";
      break;
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const limitSql = filters.limit ? `LIMIT ${Math.max(1, Math.min(200, filters.limit))}` : "";

  const rows = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug,
              s.name as subcategory_name, s.slug as subcategory_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       JOIN subcategories s ON s.id = p.subcategory_id
       ${whereSql}
       ORDER BY ${orderBy}
       ${limitSql}`
    )
    .all(...params) as Record<string, unknown>[];

  return rows.map(mapProduct);
}

export function getProductBySlugOrId(slugOrId: string | number): Product | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug,
              s.name as subcategory_name, s.slug as subcategory_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       JOIN subcategories s ON s.id = p.subcategory_id
       WHERE p.slug = ? OR CAST(p.id AS TEXT) = ?
       LIMIT 1`
    )
    .get(String(slugOrId), String(slugOrId)) as Record<string, unknown> | undefined;

  return row ? mapProduct(row) : null;
}

export function getStoreSettings(): StoreSettings {
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM store_settings").all() as { key: string; value: string }[];
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return {
    cod_enabled: map.get("cod_enabled") !== "false",
    free_shipping_threshold: Number(map.get("free_shipping_threshold") ?? 1499),
    shipping_charge_inr: Number(map.get("shipping_charge_inr") ?? 79),
    instagram_handle: map.get("instagram_handle") ?? "@shra_art_1610",
    support_phone: map.get("support_phone") ?? "+91 8830218613",
    support_email: map.get("support_email") ?? "hello@shraart.in",
  };
}

export function listActiveBanners(): Banner[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC")
    .all() as Record<string, unknown>[];
  return rows.map((r) => {
    const b = plain<Banner>(r);
    b.id = Number(b.id);
    b.is_active = Boolean(b.is_active);
    b.sort_order = Number(b.sort_order);
    return b;
  });
}

export function listAllBanners(): Banner[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM banners ORDER BY sort_order ASC, id ASC").all() as Record<string, unknown>[];
  return rows.map((r) => {
    const b = plain<Banner>(r);
    b.id = Number(b.id);
    b.is_active = Boolean(b.is_active);
    b.sort_order = Number(b.sort_order);
    return b;
  });
}

export function listReviews(options: { productId?: number; featuredOnly?: boolean; includeHidden?: boolean } = {}): Review[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: (number | string)[] = [];

  if (!options.includeHidden) {
    clauses.push("r.is_approved = 1");
  }
  if (options.productId) {
    clauses.push("r.product_id = ?");
    params.push(options.productId);
  }
  if (options.featuredOnly) {
    clauses.push("r.is_featured = 1");
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `SELECT r.*, p.name as product_name
       FROM reviews r
       LEFT JOIN products p ON p.id = r.product_id
       ${whereSql}
       ORDER BY r.is_featured DESC, r.id DESC`
    )
    .all(...params) as Record<string, unknown>[];

  return rows.map((r) => {
    const rev = plain<Review>(r);
    rev.id = Number(rev.id);
    rev.product_id = rev.product_id !== null && rev.product_id !== undefined ? Number(rev.product_id) : null;
    rev.user_id = rev.user_id !== null && rev.user_id !== undefined ? Number(rev.user_id) : null;
    rev.rating = Number(rev.rating);
    rev.is_featured = Boolean(rev.is_featured);
    rev.is_approved = Boolean(rev.is_approved);
    return rev;
  });
}

export function getUserById(id: number): User | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  return row ? mapUser(row) : null;
}

export function listUserAddresses(userId: number): Address[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC")
    .all(userId) as Record<string, unknown>[];
  return rows.map((r) => {
    const a = plain<Address>(r);
    a.id = Number(a.id);
    a.user_id = Number(a.user_id);
    a.is_default = Boolean(a.is_default);
    return a;
  });
}

export function getOrderItems(orderId: number): OrderItem[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId) as Record<string, unknown>[];
  return rows.map((r) => {
    const item = plain<OrderItem>(r);
    item.id = Number(item.id);
    item.order_id = Number(item.order_id);
    item.product_id = item.product_id !== null && item.product_id !== undefined ? Number(item.product_id) : null;
    item.unit_price_inr = Number(item.unit_price_inr);
    item.quantity = Number(item.quantity);
    return item;
  });
}

export function getOrderByNumber(orderNumber: string): Order | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM orders WHERE order_number = ? LIMIT 1")
    .get(orderNumber) as Record<string, unknown> | undefined;
  if (!row) return null;
  return mapOrder(row, getOrderItems(Number(row.id)));
}

export function listOrdersForUser(userId: number): Order[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC")
    .all(userId) as Record<string, unknown>[];
  return rows.map((r) => mapOrder(r, getOrderItems(Number(r.id))));
}

export function listAllOrders(): Order[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM orders ORDER BY id DESC").all() as Record<string, unknown>[];
  return rows.map((r) => mapOrder(r, getOrderItems(Number(r.id))));
}

export function listCoupons(activeOnly = false): Coupon[] {
  const db = getDb();
  const rows = db
    .prepare(activeOnly ? "SELECT * FROM coupons WHERE is_active = 1 ORDER BY id DESC" : "SELECT * FROM coupons ORDER BY id DESC")
    .all() as Record<string, unknown>[];
  return rows.map((r) => {
    const c = plain<Coupon>(r);
    c.id = Number(c.id);
    c.discount_value = Number(c.discount_value);
    c.min_order_inr = Number(c.min_order_inr);
    c.max_discount_inr = c.max_discount_inr !== null && c.max_discount_inr !== undefined ? Number(c.max_discount_inr) : null;
    c.is_active = Boolean(c.is_active);
    c.used_count = Number(c.used_count);
    return c;
  });
}

export function listUserNotifications(userId: number): AppNotification[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM notifications WHERE user_id = ? OR user_id IS NULL ORDER BY id DESC LIMIT 40")
    .all(userId) as Record<string, unknown>[];
  return rows.map((r) => {
    const n = plain<AppNotification>(r);
    n.id = Number(n.id);
    n.user_id = n.user_id !== null && n.user_id !== undefined ? Number(n.user_id) : null;
    n.is_read = Boolean(n.is_read);
    return n;
  });
}

export function listContactMessages(): ContactMessage[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM contact_messages ORDER BY id DESC").all() as Record<string, unknown>[];
  return rows.map((r) => {
    const m = plain<ContactMessage>(r);
    m.id = Number(m.id);
    return m;
  });
}
