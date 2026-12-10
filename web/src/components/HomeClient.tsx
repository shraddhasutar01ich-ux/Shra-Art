"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gift,
  Heart,
  Mail,
  MapPin,
  MessageCircleHeart,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import type { Banner, Category, Product, Review, StoreSettings } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { InstagramSectionsShowcase } from "./InstagramSectionsShowcase";
import { useStore } from "./StoreProvider";

interface HomeClientProps {
  banners: Banner[];
  categories: Category[];
  bestSellers: Product[];
  newArrivals: Product[];
  customizableProducts: Product[];
  reviews: Review[];
  settings: StoreSettings;
}

export function HomeClient({
  banners,
  categories,
  bestSellers,
  newArrivals,
  customizableProducts,
  reviews,
  settings,
}: HomeClientProps) {
  const { showToast } = useStore();
  const [bannerIdx, setBannerIdx] = useState(0);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    phone: "",
    occasion: "Birthday Gift",
    message: "",
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSent, setContactSent] = useState(false);

  const activeBanner = banners[bannerIdx % Math.max(1, banners.length)] || {
    title: "Handcrafted Keepsakes Wrapped in Soft Emotions",
    subtitle:
      "Artistic everlasting bouquets, glowing LED memory frames, explosion boxes & bespoke gift hampers crafted by hand in India.",
    cta_text: "Shop Now",
    cta_link: "/shop",
    image_url: "/images/hero-banner.jpg",
    badge_text: "Made with Love, Gifted with Emotions",
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        showToast(data.error || "Please check all fields", "error");
      } else {
        setContactSent(true);
        setContactForm({ name: "", email: "", phone: "", occasion: "Birthday Gift", message: "" });
        showToast(data.message || "Message received!");
      }
    } catch {
      showToast("Network error submitting inquiry", "error");
    } finally {
      setContactSubmitting(false);
    }
  };

  return (
    <div className="space-y-20 pb-8">
      {/* 1. Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-cream-100 via-blush-50 to-lavender-50 border-b border-blush-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6 animate-fadeInUp">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-blush-200 px-4 py-1.5 text-xs font-semibold text-blush-600 shadow-soft">
                <Sparkles className="w-3.5 h-3.5 text-rosegold-500" />
                <span>{activeBanner.badge_text || "Made with Love, Gifted with Emotions"}</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-ink leading-[1.08] tracking-tight">
                {activeBanner.title}
              </h1>

              <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl">
                {activeBanner.subtitle}
              </p>

              <p className="font-display italic text-xl text-blush-600 font-semibold">
                &ldquo;Made with Love, Gifted with Emotions&rdquo;
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href={activeBanner.cta_link || "/shop"}
                  className="btn-berry rounded-full px-8 py-3.5 text-sm font-semibold inline-flex items-center gap-2"
                >
                  {activeBanner.cta_text || "Shop Now"}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/shop?customizable=true"
                  className="btn-blush rounded-full px-7 py-3.5 text-sm font-semibold inline-flex items-center gap-2"
                >
                  <Heart className="w-4 h-4" />
                  Personalize a Gift
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 max-w-md border-t border-blush-200/70">
                <div>
                  <p className="font-display text-2xl font-bold text-ink">60+</p>
                  <p className="text-xs text-ink-muted">Curated Gift Styles</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-ink">4.9 ★</p>
                  <p className="text-xs text-ink-muted">Loved Across India</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-ink">100%</p>
                  <p className="text-xs text-ink-muted">Handmade Studio Craft</p>
                </div>
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-[32px] overflow-hidden border-2 border-white shadow-glow bg-white">
                <img
                  src={activeBanner.image_url || "/images/hero-banner.jpg"}
                  alt={activeBanner.title}
                  className="w-full aspect-[16/11] object-cover"
                />
                {banners.length > 1 && (
                  <div className="absolute bottom-4 right-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setBannerIdx((prev) => (prev - 1 + banners.length) % banners.length)
                      }
                      className="h-9 w-9 rounded-full bg-white/90 hover:bg-white text-ink flex items-center justify-center shadow"
                      aria-label="Previous banner"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setBannerIdx((prev) => (prev + 1) % banners.length)}
                      className="h-9 w-9 rounded-full bg-white/90 hover:bg-white text-ink flex items-center justify-center shadow"
                      aria-label="Next banner"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Floating Craft Badge */}
              <div className="hidden sm:flex absolute -bottom-5 -left-5 bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-blush-200 shadow-soft items-center gap-3 animate-floatSlow">
                <div className="h-11 w-11 rounded-xl bg-blush-100 flex items-center justify-center text-blush-600">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-ink">Complimentary Gift Wrap</p>
                  <p className="text-[11px] text-ink-muted">Silk ribbons &amp; handwritten note</p>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Bar */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Heart, title: "100% Handcrafted", sub: "Made slowly with artisan love" },
              { icon: Camera, title: "Photo & Name Custom", sub: "Upload photos right on product page" },
              { icon: Truck, title: "Pan-India Delivery", sub: "Insured handcrafted gift delivery across India" },
              { icon: ShieldCheck, title: "Secure Payments", sub: "UPI, Razorpay, Cards & COD" },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white/85 rounded-2xl p-4 border border-blush-200/70 flex items-center gap-3.5"
              >
                <div className="h-10 w-10 rounded-xl bg-blush-100 text-blush-600 flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-ink">{item.title}</p>
                  <p className="text-xs text-ink-muted">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Explore Categories (All 6 Main Categories + Subcategories) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-rosegold-600">
              Curated Collections
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1">
              Explore Our 6 Signature Gift Categories
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-blush-600 hover:underline inline-flex items-center gap-1"
          >
            Browse all gifts <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="group pastel-card rounded-3xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-glow"
            >
              <Link href={`/category/${cat.slug}`} className="relative aspect-[16/10] overflow-hidden bg-cream-200">
                <img
                  src={cat.image_url || "/images/products/cat-bouquet.jpg"}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/10 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                  <div>
                    <h3 className="font-display text-2xl font-bold">{cat.name}</h3>
                    <p className="text-xs text-white/90">
                      {cat.subcategories?.length || 10} handcrafted subcategories
                    </p>
                  </div>
                  <span className="h-9 w-9 rounded-full bg-white/90 text-blush-600 flex items-center justify-center">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <p className="text-xs text-ink-secondary leading-relaxed">{cat.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(cat.subcategories || []).slice(0, 4).map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/category/${cat.slug}?subcategory=${sub.slug}`}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-blush-50 hover:bg-blush-100 text-blush-600 border border-blush-200/70 transition-colors"
                    >
                      {sub.name}
                    </Link>
                  ))}
                  {(cat.subcategories?.length || 0) > 4 && (
                    <Link
                      href={`/category/${cat.slug}`}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-lavender-100 text-ink hover:bg-lavender-200"
                    >
                      +{(cat.subcategories?.length || 0) - 4} more
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Best Selling Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-rosegold-600">
              Customer Favorites
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1">
              Best Selling Handmade Gifts
            </h2>
          </div>
          <Link
            href="/shop?bestSeller=true"
            className="text-sm font-semibold text-blush-600 hover:underline inline-flex items-center gap-1"
          >
            View all best sellers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Customized Gifts Showcase Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[36px] rose-gold-gradient border border-blush-200/80 p-7 sm:p-12 shadow-soft overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1 text-xs font-bold text-blush-600 border border-blush-200">
                <Sparkles className="w-3.5 h-3.5" /> Bespoke Personalization Studio
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink leading-tight">
                Gifts Custom-Crafted With Your Photos, Names &amp; Songs
              </h2>
              <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                Every love story and friendship deserves one-of-a-kind keepsakes. Upload your
                Polaroids directly on any customizable gift, pick your occasion &amp; pastel ribbon
                shade, choose a delivery date, and let our artisans weave your emotions into art.
              </p>

              <ul className="space-y-2.5 text-sm text-ink">
                {[
                  "Direct photo upload for LED frames, explosion boxes & albums",
                  "Hand-lettered calligraphy notes & wax-sealed love letters",
                  "Custom Spotify song codes, names & special dates",
                ].map((line) => (
                  <li key={line} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blush-600 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/shop?customizable=true"
                  className="btn-berry rounded-full px-7 py-3 text-sm font-semibold inline-flex items-center gap-2"
                >
                  Customize Your Gift <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {customizableProducts.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.slug}`}
                  className="bg-white/95 rounded-2xl p-3.5 border border-blush-200/70 flex items-center gap-3.5 hover:shadow-glow transition-all group"
                >
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 group-hover:scale-105 transition-transform"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rosegold-600">
                      {item.subcategory_name}
                    </span>
                    <h3 className="font-display text-base font-bold text-ink line-clamp-2 mt-0.5">
                      {item.name}
                    </h3>
                    <p className="text-xs font-bold text-blush-600 mt-1">
                      Handcrafted • Enquire on 8830218613
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-rosegold-600">
              Fresh From Our Craft Table
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?newArrival=true"
            className="text-sm font-semibold text-blush-600 hover:underline inline-flex items-center gap-1"
          >
            Explore new drops <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Customer Reviews */}
      <section id="reviews" className="bg-cream-200/60 border-y border-blush-200/60 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-rosegold-600">
              Real Joy &amp; Unboxing Stories
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1">
              Customer Love &amp; Reviews
            </h2>
            <p className="text-sm text-ink-secondary mt-2">
              Thousands of smiles delivered across Mumbai, Pune, Bengaluru, Delhi &amp; beyond.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {reviews.slice(0, 4).map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-3xl p-6 border border-blush-200/70 shadow-card flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 fill-rosegold-400 text-rosegold-400"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-3 border-t border-blush-100">
                  {rev.photo_url && (
                    <img
                      src={rev.photo_url}
                      alt={rev.author_name}
                      className="w-10 h-10 rounded-full object-cover border border-blush-200"
                    />
                  )}
                  <div>
                    <p className="text-sm font-bold text-ink">{rev.author_name}</p>
                    <p className="text-xs text-ink-muted">
                      {rev.author_city || "Verified Customer"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Full @shra_art_1610 Instagram Showcase Divided by Section */}
      <InstagramSectionsShowcase />

      {/* 8. Contact Us Section */}
      <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-[36px] border border-blush-200/80 shadow-soft p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-3.5 py-1 text-xs font-bold text-blush-600">
              <MessageCircleHeart className="w-3.5 h-3.5" /> Bespoke Orders &amp; Studio Help
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink">
              Let&apos;s Craft Something Unforgettable Together
            </h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Need a bulk wedding hamper quote, rush birthday delivery, or custom color bouquet?
              Write to our Shra Art gifting concierge and we&apos;ll help design your gift.
            </p>
            <div className="space-y-3 text-sm text-ink-secondary pt-2">
              <p className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-blush-600" />
                <span>{settings.support_phone} (Mon–Sat, 10 AM – 7 PM IST)</span>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-blush-600" />
                <span>{settings.support_email}</span>
              </p>
              <p className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-blush-600" />
                <span>Ichalkaranji, Kolhapur, Maharashtra — Delivering Pan-India</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            {contactSent ? (
              <div className="h-full rounded-3xl bg-blush-50 border border-blush-200 p-8 flex flex-col items-center justify-center text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-blush-600" />
                <h3 className="font-display text-2xl font-bold text-ink">
                  Inquiry Sent with Love!
                </h3>
                <p className="text-sm text-ink-secondary max-w-md">
                  Our studio team received your message and will respond shortly via email or WhatsApp.
                </p>
                <button
                  type="button"
                  onClick={() => setContactSent(false)}
                  className="btn-blush rounded-full px-6 py-2 text-xs font-semibold"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Your Name *</label>
                  <input
                    required
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="e.g., Aisha Verma"
                    className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Phone / WhatsApp</label>
                  <input
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    placeholder="+91 98..."
                    className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Occasion</label>
                  <select
                    value={contactForm.occasion}
                    onChange={(e) => setContactForm({ ...contactForm, occasion: e.target.value })}
                    className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300"
                  >
                    <option>Birthday Gift</option>
                    <option>Anniversary Surprise</option>
                    <option>Wedding / Bulk Hampers</option>
                    <option>Valentine&apos;s / Couple Gift</option>
                    <option>Festive / Corporate Hamper</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Tell us about your dream gift *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="Share colors, delivery city, or custom gift ideas..."
                    className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={contactSubmitting}
                    className="btn-berry rounded-full px-8 py-3.5 text-sm font-semibold disabled:opacity-60"
                  >
                    {contactSubmitting ? "Sending..." : "Send Custom Request"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
