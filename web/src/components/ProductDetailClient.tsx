"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Check,
  Heart,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Upload,
  Zap,
} from "lucide-react";
import type { Product, Review } from "@/lib/types";
import { getMinDeliveryDate } from "@/lib/format";
import { OWNER_PHONE, WHATSAPP_URL } from "@/lib/navigation-domains";
import { useStore } from "./StoreProvider";
import { ProductCard } from "./ProductCard";

const OCCASION_OPTIONS = [
  "Birthday",
  "Anniversary",
  "Valentine's Day",
  "Friendship",
  "Wedding",
  "Festive",
  "Congratulations",
  "Thank You",
  "Just Because",
];

export function ProductDetailClient({
  product,
  initialReviews,
  relatedProducts,
}: {
  product: Product;
  initialReviews: Review[];
  relatedProducts: Product[];
}) {
  const router = useRouter();
  const { user, addToCart, toggleWishlist, isWishlisted, showToast } = useStore();

  const [activeImg, setActiveImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "Standard");
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || "Blush Pink");
  const [occasion, setOccasion] = useState(product.occasions[0] || "Birthday");
  const [customText, setCustomText] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [customPhotoUrl, setCustomPhotoUrl] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState(getMinDeliveryDate(product.prep_days));
  const [quantity, setQuantity] = useState(1);
  const [buyingNow, setBuyingNow] = useState(false);

  // Review state
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [reviewForm, setReviewForm] = useState({
    author_name: user?.name || "",
    author_city: "",
    rating: 5,
    comment: "",
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const minDate = getMinDeliveryDate(product.prep_days);
  const whatsappInquiryUrl = `${WHATSAPP_URL}?text=${encodeURIComponent(
    `Hi Shra Art! I want to order / enquire about "${product.name}" (Variant: ${selectedSize}, Theme: ${selectedColor}, Occasion: ${occasion}${
      customText ? `, Text: "${customText}"` : ""
    }).`
  )}`;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "customers");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        showToast(data.error || "Photo upload failed", "error");
      } else {
        setCustomPhotoUrl(data.url);
        showToast("Custom photo uploaded!");
      }
    } catch {
      showToast("Error uploading photo", "error");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleAddToCart = async (goToCheckout = false) => {
    if (goToCheckout) setBuyingNow(true);
    await addToCart(
      product,
      quantity,
      {
        selected_size: selectedSize,
        selected_color: selectedColor,
        occasion,
        custom_text: customText,
        custom_message: customMessage,
        custom_photo_url: customPhotoUrl,
        delivery_date: deliveryDate,
      },
      !goToCheckout
    );
    if (goToCheckout) {
      setBuyingNow(false);
      router.push("/checkout");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          author_name: reviewForm.author_name || user?.name || "Verified Gifter",
          author_city: reviewForm.author_city,
          rating: reviewForm.rating,
          comment: reviewForm.comment,
        }),
      });
      const data = (await res.json()) as { reviews?: Review[]; error?: string };
      if (!res.ok) {
        showToast(data.error || "Could not submit review", "error");
      } else {
        setReviews(data.reviews || []);
        setReviewForm({ author_name: user?.name || "", author_city: "", rating: 5, comment: "" });
        showToast("Thank you for sharing your Shra Art review!");
      }
    } catch {
      showToast("Network error submitting review", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Breadcrumb */}
      <nav className="text-xs text-ink-muted flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-blush-600">
          Home
        </Link>
        <span>/</span>
        <Link href={`/category/${product.category_slug}`} className="hover:text-blush-600">
          {product.category_name}
        </Link>
        <span>/</span>
        <Link
          href={`/category/${product.category_slug}?subcategory=${product.subcategory_slug}`}
          className="hover:text-blush-600"
        >
          {product.subcategory_name}
        </Link>
        <span>/</span>
        <span className="font-semibold text-ink">{product.name}</span>
      </nav>

      {/* Main Product Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-[32px] overflow-hidden bg-white border border-blush-200/70 shadow-soft aspect-square">
            <img
              src={product.images[activeImg] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all shrink-0 ${
                    activeImg === i
                      ? "border-blush-600 shadow-soft scale-[1.02]"
                      : "border-blush-200 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt={`${product.name} view ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Customization & Purchase Studio */}
        <div className="lg:col-span-6 bg-white rounded-[32px] p-6 sm:p-8 border border-blush-200/80 shadow-soft space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="rounded-full bg-blush-100 text-blush-600 px-3 py-1 text-xs font-semibold">
                {product.subcategory_name}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rosegold-600">
                <Star className="w-4 h-4 fill-rosegold-400 text-rosegold-400" />
                {product.rating_avg.toFixed(1)} ({product.rating_count} reviews)
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-2.5 mt-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-50 border border-blush-200 px-3.5 py-1.5 text-xs font-semibold text-blush-700">
                Made to Order • Custom Quote on {OWNER_PHONE}
              </span>
              <span className="text-xs text-ink-muted ml-auto">
                {product.stock > 0 ? `${product.stock} in stock` : "Out of Stock"}
              </span>
            </div>

            <p className="text-sm text-ink-secondary leading-relaxed mt-3">{product.description}</p>
          </div>

          {/* Options Grid */}
          <div className="space-y-4 pt-3 border-t border-blush-100">
            {/* Size */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                Select Size / Variant
              </label>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                      selectedSize === size
                        ? "bg-blush-600 text-white border-blush-600"
                        : "bg-cream-50 text-ink border-blush-200 hover:bg-blush-100"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                Pastel Color Theme
              </label>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                      selectedColor === color
                        ? "bg-lavender-400 text-white border-lavender-400"
                        : "bg-cream-50 text-ink border-blush-200 hover:bg-lavender-100"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Occasion & Delivery Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
                  Select Occasion
                </label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-blush-300"
                >
                  {Array.from(new Set([...product.occasions, ...OCCASION_OPTIONS])).map((occ) => (
                    <option key={occ} value={occ}>
                      {occ}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blush-600" />
                  Preferred Delivery Date
                </label>
                <input
                  type="date"
                  min={minDate}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-blush-300"
                />
              </div>
            </div>

            {/* Customization Text */}
            {product.is_customizable && (
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blush-600" />
                  {product.custom_prompt_label}
                </label>
                <input
                  type="text"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Enter names, date, song title, or monogram..."
                  className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300"
                />
              </div>
            )}

            {/* Photo Upload */}
            {product.allow_photo_upload && (
              <div className="rounded-2xl bg-lavender-50/80 border border-dashed border-lavender-300 p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-ink flex items-center gap-1.5">
                      <Upload className="w-4 h-4 text-blush-600" />
                      Upload Photo for Personalization
                    </p>
                    <p className="text-[11px] text-ink-muted mt-0.5">
                      JPG, PNG or WebP (max 5 MB). Printed crisp &amp; glossy by our studio.
                    </p>
                  </div>
                  <label className="btn-blush cursor-pointer rounded-full px-4 py-2 text-xs font-semibold text-center shrink-0">
                    {uploadingPhoto ? "Uploading..." : customPhotoUrl ? "Change Photo" : "Choose Photo"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {customPhotoUrl && (
                  <div className="mt-3 flex items-center gap-3 bg-white rounded-xl p-2 border border-blush-200">
                    <img
                      src={customPhotoUrl}
                      alt="Uploaded customization preview"
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="text-xs">
                      <p className="font-semibold text-blush-600 inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Photo attached to your gift
                      </p>
                      <button
                        type="button"
                        onClick={() => setCustomPhotoUrl("")}
                        className="block text-[11px] text-ink-muted hover:text-red-500"
                      >
                        Remove photo
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Gift Card Message */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
                Personalized Gift Message (Free Handwritten Card)
              </label>
              <textarea
                rows={2}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Write a heartfelt note for your loved one..."
                className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300"
              />
            </div>

            {/* Quantity + Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-blush-200 bg-cream-50 px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 hover:text-blush-600"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                  className="p-2 hover:text-blush-600"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock === 0}
                onClick={() => handleAddToCart(false)}
                className="flex-1 btn-berry disabled:opacity-50 rounded-full py-3.5 px-6 text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </button>

              <button
                type="button"
                disabled={product.stock === 0 || buyingNow}
                onClick={() => handleAddToCart(true)}
                className="flex-1 btn-blush disabled:opacity-50 rounded-full py-3.5 px-6 text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4" />
                {buyingNow ? "Preparing..." : "Request Order"}
              </button>

              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-pastel rounded-full py-3.5 px-5 text-sm font-semibold inline-flex items-center justify-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp {OWNER_PHONE}
              </a>

              <a
                href={`tel:${OWNER_PHONE}`}
                aria-label={`Call ${OWNER_PHONE}`}
                className="h-12 w-12 rounded-full border border-blush-200 bg-cream-50 text-blush-600 hover:bg-blush-100 flex items-center justify-center transition-colors"
              >
                <Phone className="w-5 h-5" />
              </a>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle wishlist"
                className={`h-12 w-12 rounded-full border flex items-center justify-center transition-colors ${
                  wishlisted
                    ? "bg-blush-600 text-white border-blush-600"
                    : "bg-cream-50 text-blush-600 border-blush-200 hover:bg-blush-100"
                }`}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? "fill-current" : ""}`} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-blush-100 text-xs text-ink-secondary">
            <p className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-blush-600 shrink-0" />
              Crafted in {product.prep_days} days • Insured Pan-India shipping
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blush-600 shrink-0" />
              Call / WhatsApp +91 {OWNER_PHONE} for custom pricing &amp; dispatch
            </p>
          </div>
        </div>
      </div>

      {/* Reviews & Write a Review */}
      <section className="bg-white rounded-[32px] p-6 sm:p-10 border border-blush-200/70 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-display text-3xl font-bold text-ink">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-ink-secondary">
              Be the first to share your Shra Art unboxing story for this gift!
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl bg-cream-50 border border-blush-100 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-rosegold-400 text-rosegold-400"
                        />
                      ))}
                    </div>
                    <span className="text-xs text-ink-muted">
                      {rev.author_name}
                      {rev.author_city ? ` • ${rev.author_city}` : ""}
                    </span>
                  </div>
                  <p className="text-sm text-ink-secondary">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleReviewSubmit} className="lg:col-span-5 space-y-3 bg-cream-50 p-6 rounded-3xl border border-blush-200/70">
          <h3 className="font-display text-2xl font-bold text-ink">Share Your Review</h3>
          <div>
            <label className="block text-xs font-semibold mb-1">Your Name *</label>
            <input
              required
              type="text"
              value={reviewForm.author_name}
              onChange={(e) => setReviewForm({ ...reviewForm, author_name: e.target.value })}
              placeholder="e.g., Meera K."
              className="w-full rounded-xl border border-blush-200 bg-white px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">City</label>
              <input
                type="text"
                value={reviewForm.author_city}
                onChange={(e) => setReviewForm({ ...reviewForm, author_city: e.target.value })}
                placeholder="Mumbai"
                className="w-full rounded-xl border border-blush-200 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Rating</label>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                className="w-full rounded-xl border border-blush-200 bg-white px-3.5 py-2 text-sm"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Stars
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Your Experience *</label>
            <textarea
              required
              rows={3}
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              placeholder="How did your gift turn out?"
              className="w-full rounded-xl border border-blush-200 bg-white px-3.5 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submittingReview}
            className="btn-berry rounded-full px-6 py-2.5 text-xs font-semibold w-full"
          >
            {submittingReview ? "Submitting..." : "Post Review"}
          </button>
        </form>
      </section>

      {/* Related Gifts */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="font-display text-3xl font-bold text-ink mb-6">
            You May Also Adore
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
