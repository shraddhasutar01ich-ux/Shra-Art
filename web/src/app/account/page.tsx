"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  XCircle,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import type { Address, AppNotification, Order } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";

export default function AccountPage() {
  const router = useRouter();
  const { user, authLoaded, wishlist, logout, refreshUser, showToast } = useStore();
  const [tab, setTab] = useState<"orders" | "addresses" | "wishlist" | "notifications" | "profile">(
    "orders"
  );

  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [profileForm, setProfileForm] = useState({ name: "", phone: "" });
  const [newAddress, setNewAddress] = useState({
    full_name: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
    label: "Home",
    is_default: true,
  });
  const [cancelOrderNum, setCancelOrderNum] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  useEffect(() => {
    if (authLoaded && !user) {
      router.push("/login");
    }
  }, [authLoaded, router, user]);

  useEffect(() => {
    if (!user) return;
    setProfileForm({ name: user.name, phone: user.phone || "" });
    Promise.all([
      fetch("/api/orders").then((r) => r.json()),
      fetch("/api/account/addresses").then((r) => r.json()),
      fetch("/api/notifications").then((r) => r.json()),
    ])
      .then(([oData, aData, nData]) => {
        setOrders((oData as { orders?: Order[] }).orders || []);
        setAddresses((aData as { addresses?: Address[] }).addresses || []);
        setNotifications((nData as { notifications?: AppNotification[] }).notifications || []);
      })
      .catch(() => undefined);
  }, [user]);

  if (!user) {
    return <div className="p-16 text-center text-sm text-ink-muted">Loading your account...</div>;
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profileForm),
    });
    if (res.ok) {
      await refreshUser();
      showToast("Profile updated!");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newAddress),
    });
    const data = (await res.json()) as { addresses?: Address[]; error?: string };
    if (!res.ok) {
      showToast(data.error || "Invalid address", "error");
      return;
    }
    setAddresses(data.addresses || []);
    setNewAddress({
      full_name: "",
      phone: "",
      line1: "",
      line2: "",
      city: "",
      state: "",
      pincode: "",
      label: "Home",
      is_default: false,
    });
    showToast("Address saved!");
  };

  const handleRequestCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelOrderNum) return;
    const res = await fetch(`/api/orders/${cancelOrderNum}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: cancelReason }),
    });
    const data = (await res.json()) as { order?: Order; error?: string };
    if (!res.ok || !data.order) {
      showToast(data.error || "Cancellation failed", "error");
      return;
    }
    setOrders((prev) => prev.map((o) => (o.order_number === cancelOrderNum ? data.order! : o)));
    setCancelOrderNum(null);
    setCancelReason("");
    showToast("Cancellation request submitted");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="rose-gold-gradient rounded-3xl p-6 sm:p-8 border border-blush-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-rosegold-600">
            Shra Art Member
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
            Hello, {user.name}
          </h1>
          <p className="text-xs text-ink-secondary mt-0.5">{user.email}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="btn-berry rounded-full px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" /> Owner Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="btn-blush rounded-full px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "orders" as const, label: `Orders & Tracking (${orders.length})`, icon: Package },
          { id: "addresses" as const, label: `Saved Addresses (${addresses.length})`, icon: MapPin },
          { id: "wishlist" as const, label: `Wishlist (${wishlist.length})`, icon: Heart },
          {
            id: "notifications" as const,
            label: `Notifications (${notifications.filter((n) => !n.is_read).length})`,
            icon: Bell,
          },
          { id: "profile" as const, label: "Profile Settings", icon: UserIcon },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold border transition-colors ${
              tab === t.id
                ? "bg-blush-600 text-white border-blush-600"
                : "bg-white text-ink-secondary border-blush-200 hover:bg-blush-50"
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-blush-200/70 space-y-3">
              <Package className="w-10 h-10 text-blush-400 mx-auto" />
              <p className="font-display text-2xl font-bold text-ink">No orders placed yet</p>
              <Link href="/shop" className="btn-berry inline-block rounded-full px-6 py-2.5 text-xs font-semibold">
                Shop Handmade Gifts
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-3xl p-6 border border-blush-200/70 shadow-card space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-blush-100">
                  <div>
                    <p className="text-sm font-bold text-ink">{order.order_number}</p>
                    <p className="text-xs text-ink-muted">
                      Placed on {order.created_at.slice(0, 10)} •{" "}
                      <span className="uppercase">{order.payment_method}</span> (
                      {order.payment_status})
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full bg-blush-100 text-blush-600 px-3 py-1 text-xs font-bold">
                      {order.order_status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(order.items || []).map((item) => (
                    <div key={item.id} className="flex items-center gap-3 bg-cream-50 p-3 rounded-2xl">
                      <img
                        src={item.product_image}
                        alt={item.product_name}
                        className="w-14 h-14 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-ink truncate">{item.product_name}</p>
                        <p className="text-[11px] text-ink-muted">
                          Qty {item.quantity} • {item.selected_size}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Link
                    href={`/orders/${order.order_number}`}
                    className="btn-berry rounded-full px-5 py-2 text-xs font-semibold"
                  >
                    Track Order Timeline
                  </Link>
                  {!["Shipped", "Delivered", "Cancelled", "Cancellation Requested"].includes(
                    order.order_status
                  ) && (
                    <button
                      type="button"
                      onClick={() => setCancelOrderNum(order.order_number)}
                      className="btn-blush rounded-full px-5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Request Cancellation
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Addresses Tab */}
      {tab === "addresses" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="bg-white rounded-3xl p-5 border border-blush-200/70 shadow-card flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blush-600">{addr.label}</span>
                    {addr.is_default && (
                      <span className="text-[10px] font-bold bg-lavender-100 px-2 py-0.5 rounded-full">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-sm text-ink mt-1">{addr.full_name}</p>
                  <p className="text-xs text-ink-secondary mt-1">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} -{" "}
                    {addr.pincode}
                  </p>
                  <p className="text-xs text-ink-muted mt-1">{addr.phone}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-blush-100">
                  {!addr.is_default && (
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await fetch(`/api/account/addresses/${addr.id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ is_default: true }),
                        });
                        if (res.ok) {
                          const d = (await res.json()) as { addresses: Address[] };
                          setAddresses(d.addresses);
                        }
                      }}
                      className="text-xs font-semibold text-blush-600 hover:underline"
                    >
                      Set Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch(`/api/account/addresses/${addr.id}`, {
                        method: "DELETE",
                      });
                      if (res.ok) {
                        const d = (await res.json()) as { addresses: Address[] };
                        setAddresses(d.addresses);
                        showToast("Address removed", "info");
                      }
                    }}
                    className="text-ink-muted hover:text-red-500 ml-auto"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="lg:col-span-5 bg-white rounded-3xl p-6 border border-blush-200/70 shadow-card space-y-3"
          >
            <h2 className="font-display text-2xl font-bold text-ink flex items-center gap-2">
              <Plus className="w-5 h-5 text-blush-600" /> Add New Address
            </h2>
            <input
              required
              placeholder="Recipient Full Name"
              value={newAddress.full_name}
              onChange={(e) => setNewAddress({ ...newAddress, full_name: e.target.value })}
              className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Phone"
                value={newAddress.phone}
                onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
              />
              <input
                placeholder="Label (Home/Work)"
                value={newAddress.label}
                onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
              />
            </div>
            <input
              required
              placeholder="Address Line 1"
              value={newAddress.line1}
              onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
              className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="Landmark / Area"
              value={newAddress.line2}
              onChange={(e) => setNewAddress({ ...newAddress, line2: e.target.value })}
              className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                required
                placeholder="City"
                value={newAddress.city}
                onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3 py-2.5 text-sm"
              />
              <input
                required
                placeholder="State"
                value={newAddress.state}
                onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3 py-2.5 text-sm"
              />
              <input
                required
                placeholder="PIN"
                value={newAddress.pincode}
                onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                className="w-full rounded-xl border border-blush-200 bg-cream-50 px-3 py-2.5 text-sm"
              />
            </div>
            <button type="submit" className="btn-berry w-full rounded-full py-3 text-sm font-semibold">
              Save Address
            </button>
          </form>
        </div>
      )}

      {/* Wishlist Tab */}
      {tab === "wishlist" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlist.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {/* Notifications Tab */}
      {tab === "notifications" && (
        <div className="bg-white rounded-3xl p-6 border border-blush-200/70 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-ink">Notifications</h2>
            <button
              type="button"
              onClick={async () => {
                const res = await fetch("/api/notifications", { method: "PATCH" });
                if (res.ok) {
                  const d = (await res.json()) as { notifications: AppNotification[] };
                  setNotifications(d.notifications);
                }
              }}
              className="text-xs font-semibold text-blush-600 hover:underline"
            >
              Mark all read
            </button>
          </div>
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl p-4 border ${
                n.is_read ? "bg-cream-50 border-blush-100" : "bg-blush-50 border-blush-200"
              }`}
            >
              <p className="text-sm font-bold text-ink">{n.title}</p>
              <p className="text-xs text-ink-secondary mt-1">{n.body}</p>
            </div>
          ))}
        </div>
      )}

      {/* Profile Tab */}
      {tab === "profile" && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-lg bg-white rounded-3xl p-6 border border-blush-200/70 space-y-4"
        >
          <h2 className="font-display text-2xl font-bold text-ink">Edit Profile</h2>
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name</label>
            <input
              required
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="w-full rounded-xl border border-blush-200 bg-cream-50 px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone Number</label>
            <input
              type="tel"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              className="w-full rounded-xl border border-blush-200 bg-cream-50 px-4 py-2.5 text-sm"
            />
          </div>
          <button type="submit" className="btn-berry rounded-full px-7 py-2.5 text-sm font-semibold">
            Save Changes
          </button>
        </form>
      )}

      {/* Cancellation Modal */}
      {cancelOrderNum && (
        <div className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleRequestCancel}
            className="bg-white rounded-3xl max-w-md w-full p-6 border border-blush-200 shadow-glow space-y-4"
          >
            <h3 className="font-display text-2xl font-bold text-ink">
              Request Order Cancellation
            </h3>
            <p className="text-xs text-ink-secondary">
              Order <strong>{cancelOrderNum}</strong>: please share why you&apos;d like to cancel so
              our studio team can review and process your refund.
            </p>
            <textarea
              required
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Reason for cancellation..."
              className="w-full rounded-2xl border border-blush-200 bg-cream-50 p-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelOrderNum(null)}
                className="btn-blush rounded-full px-5 py-2 text-xs font-semibold"
              >
                Keep Order
              </button>
              <button type="submit" className="btn-berry rounded-full px-5 py-2 text-xs font-semibold">
                Submit Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
