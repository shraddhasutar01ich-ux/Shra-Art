"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Lock,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { OWNER_PHONE, WHATSAPP_URL } from "@/lib/navigation-domains";
import { useStore } from "@/components/StoreProvider";
import type { Address } from "@/lib/types";

function CheckoutContent() {
  const router = useRouter();
  const { user, cart, cartCount, clearCart, showToast } = useStore();

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
    notes: "",
    save_address: true,
  });

  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        full_name: prev.full_name || user.name,
        email: prev.email || user.email,
        phone: prev.phone || user.phone || "",
      }));
      fetch("/api/account/addresses")
        .then((r) => r.json())
        .then((d: { addresses?: Address[] }) => {
          const list = d.addresses || [];
          setSavedAddresses(list);
          const def = list.find((a) => a.is_default) || list[0];
          if (def) {
            setForm((prev) => ({
              ...prev,
              full_name: def.full_name,
              phone: def.phone,
              line1: def.line1,
              line2: def.line2,
              city: def.city,
              state: def.state,
              pincode: def.pincode,
            }));
          }
        })
        .catch(() => undefined);
    }
  }, [user]);

  const linePayload = cart.map((item) => ({
    product_id: item.product_id,
    quantity: item.quantity,
    selected_size: item.selected_size,
    selected_color: item.selected_color,
    occasion: item.occasion,
    custom_text: item.custom_text,
    custom_message: item.custom_message,
    custom_photo_url: item.custom_photo_url,
    delivery_date: item.delivery_date,
  }));

  const submitFinalOrder = async () => {
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: form.full_name,
          customer_email: form.email,
          customer_phone: form.phone,
          shipping_address: {
            full_name: form.full_name,
            phone: form.phone,
            line1: form.line1,
            line2: form.line2,
            city: form.city,
            state: form.state,
            pincode: form.pincode,
          },
          items: linePayload,
          coupon_code: "",
          payment_method: "cod",
          save_address: Boolean(user && form.save_address),
          clear_cart: true,
          notes: form.notes,
        }),
      });
      const data = (await res.json()) as { order?: { order_number: string }; error?: string };
      if (!res.ok || !data.order) {
        showToast(data.error || "Could not place order", "error");
        return;
      }

      await clearCart();
      showToast("Order request submitted with love!");
      router.push(`/order-confirmation/${data.order.order_number}`);
    } catch {
      showToast("Network error while placing order", "error");
    } finally {
      setPlacing(false);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast("Your cart is empty", "error");
      return;
    }
    await submitFinalOrder();
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-4xl font-bold text-ink">Your gift bag is empty</h1>
        <p className="text-sm text-ink-secondary">
          Add handmade gifts to your cart before proceeding to checkout.
        </p>
        <Link href="/shop" className="btn-berry inline-block rounded-full px-8 py-3 text-sm font-semibold">
          Browse Gifts
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-rosegold-600 inline-flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" /> Secure Encrypted Checkout
        </span>
        <h1 className="font-display text-4xl font-bold text-ink mt-1">
          Complete Your Gift Order
        </h1>
      </div>

      <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Address + Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Saved Addresses */}
          {savedAddresses.length > 0 && (
            <div className="bg-white rounded-3xl p-6 border border-blush-200/70 shadow-card space-y-3">
              <h2 className="font-display text-2xl font-bold text-ink">Saved Addresses</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        full_name: addr.full_name,
                        phone: addr.phone,
                        line1: addr.line1,
                        line2: addr.line2,
                        city: addr.city,
                        state: addr.state,
                        pincode: addr.pincode,
                      }))
                    }
                    className="text-left p-3.5 rounded-2xl border border-blush-200 hover:border-blush-500 bg-cream-50 transition-colors"
                  >
                    <p className="text-xs font-bold text-blush-600">{addr.label}</p>
                    <p className="text-sm font-semibold text-ink mt-0.5">{addr.full_name}</p>
                    <p className="text-xs text-ink-secondary line-clamp-2">
                      {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Form */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-blush-200/70 shadow-card space-y-4">
            <h2 className="font-display text-2xl font-bold text-ink">
              Recipient &amp; Delivery Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name *</label>
                <input
                  required
                  type="text"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email for Updates *</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Phone / WhatsApp *</label>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98..."
                  className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">PIN Code *</label>
                <input
                  required
                  type="text"
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  placeholder="400050"
                  className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">House / Flat / Street *</label>
                <input
                  required
                  type="text"
                  value={form.line1}
                  onChange={(e) => setForm({ ...form, line1: e.target.value })}
                  placeholder="Apartment, Street Name"
                  className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Landmark / Area</label>
                <input
                  type="text"
                  value={form.line2}
                  onChange={(e) => setForm({ ...form, line2: e.target.value })}
                  className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">City *</label>
                  <input
                    required
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">State *</label>
                  <input
                    required
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Special Delivery Instructions</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Call before arriving, surprise gift instructions, etc."
                  className="w-full rounded-2xl border border-blush-200 bg-cream-50 px-4 py-2.5 text-sm"
                />
              </div>
            </div>
            {user && (
              <label className="inline-flex items-center gap-2 text-xs text-ink-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.save_address}
                  onChange={(e) => setForm({ ...form, save_address: e.target.checked })}
                  className="accent-[#8B3A52]"
                />
                Save this address to my Shra Art profile
              </label>
            )}
          </div>

          {/* Confirmation Method */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-blush-200/70 shadow-card space-y-4">
            <h2 className="font-display text-2xl font-bold text-ink">Order &amp; Quote Confirmation</h2>
            <div className="flex items-start gap-3.5 p-4 rounded-2xl border bg-blush-50 border-blush-300 shadow-soft">
              <div className="h-10 w-10 rounded-xl bg-white border border-blush-200 flex items-center justify-center text-blush-600 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-ink">
                  Direct Confirmation via Call / WhatsApp ({OWNER_PHONE})
                </p>
                <p className="text-xs text-ink-secondary">
                  Shraddha Sutar will personally review your customizations and confirm your final
                  quote, payment option (UPI / Bank / Cash on Delivery), and dispatch timeline.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-blush-200/80 shadow-soft space-y-5 sticky top-28">
            <h2 className="font-display text-2xl font-bold text-ink">
              Order Summary ({cartCount} items)
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={String(item.id)} className="flex items-center gap-3">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-14 h-14 rounded-xl object-cover border border-blush-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-ink truncate">{item.product.name}</p>
                    <p className="text-[11px] text-ink-muted">
                      Qty {item.quantity} • {item.selected_size}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-blush-700 bg-blush-50 border border-blush-200 rounded-full px-2.5 py-0.5 shrink-0">
                    Custom Quote
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs text-ink-secondary border-t border-blush-100 pt-4">
              <div className="flex justify-between">
                <span>Selected Creations</span>
                <span className="font-semibold text-ink">{cart.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Quantity</span>
                <span className="font-semibold text-ink">{cartCount} items</span>
              </div>
              <div className="flex justify-between">
                <span>Studio Contact</span>
                <a href={`tel:${OWNER_PHONE}`} className="font-bold text-blush-600 hover:underline">
                  +91 {OWNER_PHONE}
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={`tel:${OWNER_PHONE}`}
                className="flex-1 btn-blush rounded-full py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" /> Call {OWNER_PHONE}
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="flex-1 rounded-full py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </a>
            </div>

            <button
              type="submit"
              disabled={placing}
              className="btn-berry w-full rounded-full py-4 text-sm font-semibold disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              {placing ? "Submitting Order Request..." : "Confirm Custom Order Request"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm text-ink-muted">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
