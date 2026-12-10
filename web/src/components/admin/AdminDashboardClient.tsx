"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Box,
  Check,
  IndianRupee,
  Megaphone,
  Package,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import type {
  Banner,
  Category,
  ContactMessage,
  Coupon,
  Order,
  OrderStatus,
  Product,
  Review,
  StoreSettings,
} from "@/lib/types";
import { formatINR } from "@/lib/format";
import { useStore } from "@/components/StoreProvider";
import { AdminProductsTab } from "./AdminProductsTab";
import { AdminMarketingTab } from "./AdminMarketingTab";

interface AnalyticsPayload {
  metrics: {
    totalRevenue: number;
    paidRevenue: number;
    totalOrders: number;
    avgOrderValue: number;
    pendingOrders: number;
    cancellationRequests: number;
    lowStockProducts: number;
    customerCount: number;
    productCount: number;
  };
  categoryRevenue: { category_name: string; revenue: number; units: number }[];
  statusBreakdown: { order_status: string; count: number }[];
  dailySales: { day: string; revenue: number; orders: number }[];
  bestSelling: Product[];
}

interface AdminCustomer {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  is_active: boolean;
  created_at: string;
  order_count: number;
  total_spent: number;
}

const ORDER_STATUSES: OrderStatus[] = [
  "Placed",
  "Crafting",
  "Packed",
  "Shipped",
  "Delivered",
  "Cancellation Requested",
  "Cancelled",
];

export function AdminDashboardClient() {
  const { user, authLoaded, showToast } = useStore();
  const [tab, setTab] = useState<"analytics" | "products" | "orders" | "customers" | "marketing">(
    "analytics"
  );
  const [loading, setLoading] = useState(true);

  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [anR, prR, caR, orR, cuR, coR, baR, reR, meR, seR] = await Promise.all([
        fetch("/api/admin/analytics"),
        fetch("/api/admin/products"),
        fetch("/api/admin/categories"),
        fetch("/api/admin/orders"),
        fetch("/api/admin/customers"),
        fetch("/api/admin/coupons"),
        fetch("/api/admin/banners"),
        fetch("/api/admin/reviews"),
        fetch("/api/admin/messages"),
        fetch("/api/admin/settings"),
      ]);

      if (anR.ok) setAnalytics((await anR.json()) as AnalyticsPayload);
      if (prR.ok) setProducts(((await prR.json()) as { products: Product[] }).products || []);
      if (caR.ok) setCategories(((await caR.json()) as { categories: Category[] }).categories || []);
      if (orR.ok) setOrders(((await orR.json()) as { orders: Order[] }).orders || []);
      if (cuR.ok) setCustomers(((await cuR.json()) as { customers: AdminCustomer[] }).customers || []);
      if (coR.ok) setCoupons(((await coR.json()) as { coupons: Coupon[] }).coupons || []);
      if (baR.ok) setBanners(((await baR.json()) as { banners: Banner[] }).banners || []);
      if (reR.ok) setReviews(((await reR.json()) as { reviews: Review[] }).reviews || []);
      if (meR.ok) setMessages(((await meR.json()) as { messages: ContactMessage[] }).messages || []);
      if (seR.ok) setSettings(((await seR.json()) as { settings: StoreSettings }).settings);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      loadAll();
    } else if (authLoaded) {
      setLoading(false);
    }
  }, [authLoaded, loadAll, user]);

  if (!authLoaded || (loading && !analytics)) {
    return <div className="p-16 text-center text-sm text-ink-muted">Loading Shra Art Admin Portal...</div>;
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto my-20 bg-white rounded-[32px] p-10 border border-blush-200 shadow-glow text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-blush-600 mx-auto" />
        <h1 className="font-display text-3xl font-bold text-ink">Owner Admin Access Required</h1>
        <p className="text-sm text-ink-secondary">
          Please sign in with the Shra Art Owner account (<code>admin@shraart.in</code>) to manage
          catalogs, customer orders, coupons &amp; revenue analytics.
        </p>
        <Link href="/login" className="btn-berry inline-block rounded-full px-7 py-3 text-sm font-semibold">
          Go to Sign In
        </Link>
      </div>
    );
  }

  const maxCatRev = Math.max(1, ...(analytics?.categoryRevenue.map((c) => c.revenue) || [1]));
  const maxDayRev = Math.max(1, ...(analytics?.dailySales.map((d) => d.revenue) || [1]));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Top Header */}
      <div className="rose-gold-gradient rounded-3xl p-6 sm:p-8 border border-blush-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-rosegold-600">
            Shra Art Studio Command Center
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink mt-1">
            Owner Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={loadAll}
          className="btn-blush rounded-full px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-2 self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Live Data
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "analytics" as const, label: "Revenue & Analytics", icon: BarChart3 },
          { id: "products" as const, label: `Catalog & Categories (${products.length})`, icon: Box },
          {
            id: "orders" as const,
            label: `Orders (${orders.length})${analytics?.metrics.cancellationRequests ? ` • ${analytics.metrics.cancellationRequests} Cancel Req` : ""}`,
            icon: ShoppingBag,
          },
          { id: "customers" as const, label: `Customers (${customers.length})`, icon: Users },
          { id: "marketing" as const, label: "Coupons, Banners & Settings", icon: Megaphone },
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

      {/* 1. Analytics & Revenue Dashboard */}
      {tab === "analytics" && analytics && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Total Store Revenue",
                value: formatINR(analytics.metrics.totalRevenue),
                sub: `Paid: ${formatINR(analytics.metrics.paidRevenue)}`,
                icon: IndianRupee,
              },
              {
                label: "Total Orders",
                value: String(analytics.metrics.totalOrders),
                sub: `${analytics.metrics.pendingOrders} pending studio fulfillment`,
                icon: Package,
              },
              {
                label: "Avg. Order Value",
                value: formatINR(analytics.metrics.avgOrderValue),
                sub: `${analytics.metrics.customerCount} registered customers`,
                icon: ShoppingBag,
              },
              {
                label: "Catalog & Stock",
                value: `${analytics.metrics.productCount} Gifts`,
                sub: `${analytics.metrics.lowStockProducts} low-stock alerts`,
                icon: Box,
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-white rounded-3xl p-5 border border-blush-200/70 shadow-card space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink-muted">{kpi.label}</span>
                  <div className="h-8 w-8 rounded-xl bg-blush-100 text-blush-600 flex items-center justify-center">
                    <kpi.icon className="w-4 h-4" />
                  </div>
                </div>
                <p className="font-display text-3xl font-bold text-ink">{kpi.value}</p>
                <p className="text-[11px] text-ink-secondary">{kpi.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Daily Sales Chart */}
            <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-blush-200/70 shadow-card space-y-4">
              <h2 className="font-display text-2xl font-bold text-ink">Sales Trend (₹)</h2>
              <div className="flex items-end gap-3 h-48 pt-4 border-b border-blush-100">
                {analytics.dailySales.map((d) => {
                  const pct = Math.max(12, Math.round((d.revenue / maxDayRev) * 100));
                  return (
                    <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[10px] font-bold text-blush-600">
                        {formatINR(d.revenue)}
                      </span>
                      <div
                        className="w-full max-w-[44px] rounded-t-xl bg-gradient-to-t from-blush-600 to-blush-300"
                        style={{ height: `${pct}%` }}
                      />
                      <span className="text-[10px] text-ink-muted">{d.day.slice(5)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Category Revenue */}
            <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-blush-200/70 shadow-card space-y-4">
              <h2 className="font-display text-2xl font-bold text-ink">Revenue by Category</h2>
              <div className="space-y-3">
                {analytics.categoryRevenue.map((cat) => (
                  <div key={cat.category_name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-ink">{cat.category_name}</span>
                      <span className="font-bold text-blush-600">
                        {formatINR(cat.revenue)} ({cat.units} sold)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-cream-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blush-500 to-rosegold-400"
                        style={{
                          width: `${Math.max(4, Math.round((cat.revenue / maxCatRev) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Best Selling Products */}
          <div className="bg-white rounded-3xl p-6 border border-blush-200/70 shadow-card space-y-4">
            <h2 className="font-display text-2xl font-bold text-ink">Best-Selling Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {analytics.bestSelling.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-cream-50 border border-blush-100"
                >
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink truncate">{p.name}</p>
                    <p className="text-[11px] text-ink-muted">
                      {formatINR(p.discount_price_inr || p.price_inr)} • {p.rating_count} reviews
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. Products & Categories */}
      {tab === "products" && (
        <AdminProductsTab products={products} categories={categories} onRefresh={loadAll} />
      )}

      {/* 3. Orders Management */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.map((o) => (
            <div
              key={o.id}
              className="bg-white rounded-3xl p-6 border border-blush-200/70 shadow-card space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-blush-100">
                <div>
                  <p className="text-sm font-bold text-ink">
                    {o.order_number} • {o.customer_name}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {o.customer_email} • {o.customer_phone} •{" "}
                    <span className="uppercase">{o.payment_method}</span> ({o.payment_status})
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-bold text-base text-blush-600">
                    {formatINR(o.total_inr)}
                  </span>
                  <select
                    value={o.order_status}
                    onChange={async (e) => {
                      const res = await fetch(`/api/admin/orders/${o.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ order_status: e.target.value }),
                      });
                      if (res.ok) {
                        await loadAll();
                        showToast(`Updated ${o.order_number} to ${e.target.value}`);
                      }
                    }}
                    className="rounded-full border border-blush-200 bg-cream-50 px-3.5 py-1.5 text-xs font-bold text-ink"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {o.cancellation_status === "requested" && (
                <div className="rounded-2xl bg-blush-50 border border-blush-200 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs">
                    <p className="font-bold text-blush-600">Customer Cancellation Requested</p>
                    <p className="text-ink-secondary">Reason: {o.cancellation_reason}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/orders/${o.id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ cancellation_status: "approved" }),
                        });
                        await loadAll();
                        showToast("Cancellation approved & stock restored");
                      }}
                      className="btn-berry rounded-full px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve Cancel
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/orders/${o.id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ cancellation_status: "rejected" }),
                        });
                        await loadAll();
                        showToast("Cancellation rejected", "info");
                      }}
                      className="btn-blush rounded-full px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {(o.items || []).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 p-3 rounded-2xl bg-cream-50 border border-blush-100"
                  >
                    <img
                      src={item.custom_photo_url || item.product_image}
                      alt={item.product_name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="space-y-0.5">
                      <p className="font-bold text-ink">{item.product_name}</p>
                      <p className="text-ink-secondary">
                        Qty {item.quantity} • {item.selected_size} • {item.selected_color}
                      </p>
                      {item.custom_text && (
                        <p className="text-blush-600 font-semibold">Custom: {item.custom_text}</p>
                      )}
                      {item.custom_message && (
                        <p className="text-ink-muted">Note: {item.custom_message}</p>
                      )}
                      {item.delivery_date && (
                        <p className="text-ink-muted">Target Delivery: {item.delivery_date}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Customers */}
      {tab === "customers" && (
        <div className="bg-white rounded-3xl border border-blush-200/70 shadow-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream-50 border-b border-blush-200/60 text-ink-muted uppercase">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Role</th>
                <th className="p-4">Orders</th>
                <th className="p-4">Total Spent</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blush-100">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="p-4">
                    <p className="font-bold text-ink">{c.name}</p>
                    <p className="text-[11px] text-ink-muted">
                      {c.email} {c.phone ? `• ${c.phone}` : ""}
                    </p>
                  </td>
                  <td className="p-4 uppercase font-semibold">{c.role}</td>
                  <td className="p-4">{c.order_count}</td>
                  <td className="p-4 font-bold text-blush-600">{formatINR(c.total_spent)}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold ${
                        c.is_active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                      }`}
                    >
                      {c.is_active ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {c.role !== "admin" && (
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/customers/${c.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ is_active: !c.is_active }),
                          });
                          await loadAll();
                        }}
                        className="btn-blush rounded-full px-3 py-1.5 text-xs font-semibold"
                      >
                        {c.is_active ? "Disable" : "Enable"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. Coupons, Banners, Reviews & Settings */}
      {tab === "marketing" && settings && (
        <AdminMarketingTab
          coupons={coupons}
          banners={banners}
          reviews={reviews}
          messages={messages}
          settings={settings}
          onRefresh={loadAll}
        />
      )}
    </div>
  );
}
