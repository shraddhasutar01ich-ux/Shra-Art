"use client";

import React, { useState } from "react";
import { Check, Eye, EyeOff, Image as ImageIcon, Star, Tag, Trash2, Upload } from "lucide-react";
import type { Banner, ContactMessage, Coupon, Review, StoreSettings } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { useStore } from "@/components/StoreProvider";

interface AdminMarketingTabProps {
  coupons: Coupon[];
  banners: Banner[];
  reviews: Review[];
  messages: ContactMessage[];
  settings: StoreSettings;
  onRefresh: () => Promise<void>;
}

export function AdminMarketingTab({
  coupons,
  banners,
  reviews,
  messages,
  settings,
  onRefresh,
}: AdminMarketingTabProps) {
  const { showToast } = useStore();
  const [subTab, setSubTab] = useState<"coupons" | "banners" | "reviews" | "messages" | "settings">(
    "coupons"
  );

  const [couponForm, setCouponForm] = useState({
    code: "",
    description: "",
    discount_type: "percent" as "percent" | "flat",
    discount_value: 15,
    min_order_inr: 500,
    max_discount_inr: 500,
    expires_at: "2027-12-31",
  });

  const [bannerForm, setBannerForm] = useState({
    title: "",
    subtitle: "",
    cta_text: "Shop Now",
    cta_link: "/shop",
    image_url: "/images/hero-banner.jpg",
    badge_text: "Made with Love, Gifted with Emotions",
  });

  const [settingsForm, setSettingsForm] = useState<StoreSettings>(settings);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(couponForm),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      showToast(d.error || "Could not create coupon", "error");
      return;
    }
    setCouponForm({
      code: "",
      description: "",
      discount_type: "percent",
      discount_value: 15,
      min_order_inr: 500,
      max_discount_inr: 500,
      expires_at: "2027-12-31",
    });
    await onRefresh();
    showToast("Coupon created!");
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bannerForm),
    });
    if (res.ok) {
      setBannerForm({
        title: "",
        subtitle: "",
        cta_text: "Shop Now",
        cta_link: "/shop",
        image_url: "/images/hero-banner.jpg",
        badge_text: "Made with Love",
      });
      await onRefresh();
      showToast("Homepage banner added!");
    }
  };

  const handleUploadBannerImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "banners");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string };
    if (res.ok && data.url) {
      setBannerForm((prev) => ({ ...prev, image_url: data.url! }));
      showToast("Banner image uploaded!");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      await onRefresh();
      showToast("Store settings updated!");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "coupons" as const, label: `Coupons (${coupons.length})` },
          { id: "banners" as const, label: `Homepage Banners (${banners.length})` },
          { id: "reviews" as const, label: `Reviews (${reviews.length})` },
          { id: "messages" as const, label: `Inquiries (${messages.length})` },
          { id: "settings" as const, label: "Checkout & Store Settings" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`rounded-full px-5 py-2 text-xs font-semibold border ${
              subTab === t.id
                ? "bg-blush-600 text-white border-blush-600"
                : "bg-white text-ink-secondary border-blush-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Coupons */}
      {subTab === "coupons" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl p-4 border border-blush-200/70 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-bold text-sm text-blush-600">
                      <Tag className="w-3.5 h-3.5" /> {c.code}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        c.is_active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {c.is_active ? "Active" : "Paused"}
                    </span>
                  </div>
                  <p className="text-xs text-ink-secondary mt-0.5">{c.description}</p>
                  <p className="text-[11px] text-ink-muted mt-1">
                    {c.discount_type === "percent" ? `${c.discount_value}% off` : `${formatINR(c.discount_value)} off`} • Min order {formatINR(c.min_order_inr)} • Used {c.used_count}x
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/coupons/${c.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ is_active: !c.is_active }),
                      });
                      await onRefresh();
                    }}
                    className="btn-blush rounded-full px-3 py-1.5 text-xs font-semibold"
                  >
                    {c.is_active ? "Pause" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/coupons/${c.id}`, { method: "DELETE" });
                      await onRefresh();
                    }}
                    className="text-ink-muted hover:text-red-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-5 bg-white rounded-3xl p-6 border border-blush-200/70 space-y-3 self-start"
          >
            <h3 className="font-display text-2xl font-bold text-ink">Create Coupon</h3>
            <input
              required
              placeholder="Code (e.g., FESTIVE20)"
              value={couponForm.code}
              onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
              className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm uppercase font-bold"
            />
            <input
              placeholder="Description"
              value={couponForm.description}
              onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
              className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={couponForm.discount_type}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, discount_type: e.target.value as "percent" | "flat" })
                }
                className="rounded-xl border border-blush-200 bg-cream-50 px-3 py-2.5 text-sm"
              >
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat INR (₹)</option>
              </select>
              <input
                required
                type="number"
                value={couponForm.discount_value}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, discount_value: Number(e.target.value) })
                }
                className="rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Min Order (₹)</label>
                <input
                  type="number"
                  value={couponForm.min_order_inr}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, min_order_inr: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Max Discount (₹)</label>
                <input
                  type="number"
                  value={couponForm.max_discount_inr}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, max_discount_inr: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <button type="submit" className="btn-berry w-full rounded-full py-3 text-xs font-semibold">
              Add Coupon Code
            </button>
          </form>
        </div>
      )}

      {/* Banners */}
      {subTab === "banners" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            {banners.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-3xl p-4 border border-blush-200/70 flex flex-col sm:flex-row gap-4 items-center"
              >
                <img
                  src={b.image_url}
                  alt={b.title}
                  className="w-28 h-20 rounded-2xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-ink truncate">{b.title}</p>
                  <p className="text-xs text-ink-secondary line-clamp-2">{b.subtitle}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/banners/${b.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ is_active: !b.is_active }),
                      });
                      await onRefresh();
                    }}
                    className="btn-blush rounded-full px-3 py-1.5 text-xs font-semibold"
                  >
                    {b.is_active ? "Active" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/banners/${b.id}`, { method: "DELETE" });
                      await onRefresh();
                    }}
                    className="text-ink-muted hover:text-red-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCreateBanner}
            className="lg:col-span-5 bg-white rounded-3xl p-6 border border-blush-200/70 space-y-3 self-start"
          >
            <h3 className="font-display text-2xl font-bold text-ink flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-blush-600" /> Add Homepage Banner
            </h3>
            <input
              required
              placeholder="Headline Title"
              value={bannerForm.title}
              onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
              className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Subtitle"
              value={bannerForm.subtitle}
              onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
              className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="CTA Text"
                value={bannerForm.cta_text}
                onChange={(e) => setBannerForm({ ...bannerForm, cta_text: e.target.value })}
                className="rounded-xl border border-blush-200 bg-cream-50 px-3 py-2 text-xs"
              />
              <input
                placeholder="CTA Link (/shop)"
                value={bannerForm.cta_link}
                onChange={(e) => setBannerForm({ ...bannerForm, cta_link: e.target.value })}
                className="rounded-xl border border-blush-200 bg-cream-50 px-3 py-2 text-xs"
              />
            </div>
            <div className="flex gap-2 items-center">
              <input
                required
                value={bannerForm.image_url}
                onChange={(e) => setBannerForm({ ...bannerForm, image_url: e.target.value })}
                className="flex-1 rounded-xl border border-blush-200 bg-cream-50 px-3 py-2 text-xs"
              />
              <label className="btn-blush cursor-pointer rounded-full px-3 py-2 text-xs font-semibold inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" /> Upload
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleUploadBannerImage}
                  className="hidden"
                />
              </label>
            </div>
            <button type="submit" className="btn-berry w-full rounded-full py-3 text-xs font-semibold">
              Publish Banner
            </button>
          </form>
        </div>
      )}

      {/* Reviews */}
      {subTab === "reviews" && (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-2xl p-4 border border-blush-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-ink">{r.author_name}</span>
                  <span className="text-xs text-rosegold-600 inline-flex items-center gap-0.5 font-bold">
                    <Star className="w-3.5 h-3.5 fill-rosegold-400 text-rosegold-400" /> {r.rating}
                  </span>
                  {r.product_name && (
                    <span className="text-xs text-ink-muted">on {r.product_name}</span>
                  )}
                </div>
                <p className="text-xs text-ink-secondary mt-1">{r.comment}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/reviews/${r.id}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ is_featured: !r.is_featured }),
                    });
                    await onRefresh();
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    r.is_featured
                      ? "bg-blush-600 text-white"
                      : "bg-cream-50 border border-blush-200 text-ink"
                  }`}
                >
                  {r.is_featured ? "Featured" : "Feature"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/reviews/${r.id}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ is_approved: !r.is_approved }),
                    });
                    await onRefresh();
                  }}
                  className="p-2 rounded-full bg-blush-50 text-blush-600"
                  title="Toggle visibility"
                >
                  {r.is_approved ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/reviews/${r.id}`, { method: "DELETE" });
                    await onRefresh();
                  }}
                  className="p-2 text-ink-muted hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Contact Messages */}
      {subTab === "messages" && (
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center text-sm text-ink-muted border border-blush-200/70">
              No customer contact inquiries yet.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className="bg-white rounded-2xl p-4 border border-blush-200/70 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-ink">
                    {m.name}{" "}
                    <span className="text-xs font-normal text-ink-muted">
                      ({m.email} {m.phone ? `• ${m.phone}` : ""})
                    </span>
                  </p>
                  <p className="text-xs font-semibold text-blush-600">{m.occasion}</p>
                  <p className="text-xs text-ink-secondary">{m.message}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/admin/messages", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id: m.id, status: "replied" }),
                    });
                    await onRefresh();
                  }}
                  className="btn-blush rounded-full px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  <Check className="w-3.5 h-3.5" /> {m.status === "replied" ? "Replied" : "Mark Replied"}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Settings */}
      {subTab === "settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-xl bg-white rounded-3xl p-6 border border-blush-200/70 shadow-card space-y-4 text-sm"
        >
          <h3 className="font-display text-2xl font-bold text-ink">
            Payment &amp; Shipping Configuration
          </h3>
          <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-cream-50 border border-blush-200 cursor-pointer">
            <input
              type="checkbox"
              checked={settingsForm.cod_enabled}
              onChange={(e) => setSettingsForm({ ...settingsForm, cod_enabled: e.target.checked })}
              className="accent-[#8B3A52]"
            />
            <div>
              <p className="font-bold text-ink">Enable Cash on Delivery (COD)</p>
              <p className="text-xs text-ink-muted">Allow customers to choose COD at checkout</p>
            </div>
          </label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Free Shipping Threshold (₹)
              </label>
              <input
                type="number"
                value={settingsForm.free_shipping_threshold}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    free_shipping_threshold: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Standard Shipping (₹)</label>
              <input
                type="number"
                value={settingsForm.shipping_charge_inr}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    shipping_charge_inr: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Support Phone</label>
              <input
                value={settingsForm.support_phone}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, support_phone: e.target.value })
                }
                className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Support Email</label>
              <input
                value={settingsForm.support_email}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, support_email: e.target.value })
                }
                className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5"
              />
            </div>
          </div>
          <button type="submit" className="btn-berry rounded-full px-7 py-3 text-xs font-semibold">
            Save Store Settings
          </button>
        </form>
      )}
    </div>
  );
}
