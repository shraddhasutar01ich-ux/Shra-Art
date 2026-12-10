import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Gift, PackageCheck, Phone, Sparkles, Truck } from "lucide-react";
import { getOrderByNumber } from "@/lib/db";
import { OWNER_PHONE } from "@/lib/navigation-domains";

export const dynamic = "force-dynamic";

const STEPS = [
  { key: "Placed", label: "Order Placed", icon: Gift },
  { key: "Crafting", label: "Crafting with Love", icon: Sparkles },
  { key: "Packed", label: "Gift Wrapped", icon: PackageCheck },
  { key: "Shipped", label: "In Transit", icon: Truck },
  { key: "Delivered", label: "Delivered", icon: Check },
];

export default async function OrderTrackingPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = getOrderByNumber(orderNumber);
  if (!order) notFound();

  const currentIdx = STEPS.findIndex((s) => s.key === order.order_status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-rosegold-600">
            Live Order Tracking
          </span>
          <h1 className="font-display text-4xl font-bold text-ink mt-1">
            {order.order_number}
          </h1>
          <p className="text-xs text-ink-secondary mt-1">
            Tracking Number: <strong>{order.tracking_number}</strong> • Placed{" "}
            {order.created_at.slice(0, 10)}
          </p>
        </div>
        <Link href="/account" className="btn-blush rounded-full px-5 py-2 text-xs font-semibold">
          Back to Account
        </Link>
      </div>

      {/* Milestone Bar */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-blush-200/80 shadow-soft">
        {order.order_status === "Cancelled" || order.order_status === "Cancellation Requested" ? (
          <div className="p-4 rounded-2xl bg-blush-50 border border-blush-200 text-sm">
            <p className="font-bold text-blush-600">Status: {order.order_status}</p>
            {order.cancellation_reason && (
              <p className="text-xs text-ink-secondary mt-1">
                Reason: {order.cancellation_reason}
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {STEPS.map((step, idx) => {
              const reached = currentIdx >= idx;
              const Icon = step.icon;
              return (
                <div
                  key={step.key}
                  className={`rounded-2xl p-4 text-center border transition-colors ${
                    reached
                      ? "bg-blush-50 border-blush-300 text-blush-600"
                      : "bg-cream-50 border-blush-100 text-ink-muted"
                  }`}
                >
                  <div
                    className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-2 ${
                      reached ? "bg-blush-600 text-white" : "bg-white border border-blush-200"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold">{step.label}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Items */}
      <div className="bg-white rounded-3xl p-6 border border-blush-200/80 shadow-card space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-display text-2xl font-bold text-ink">Items in This Shipment</h2>
          <a
            href={`tel:${OWNER_PHONE}`}
            className="text-xs font-semibold text-blush-600 hover:underline inline-flex items-center gap-1"
          >
            <Phone className="w-3.5 h-3.5" /> Support: {OWNER_PHONE}
          </a>
        </div>
        {(order.items || []).map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 p-3.5 rounded-2xl bg-cream-50 border border-blush-100"
          >
            <img
              src={item.product_image}
              alt={item.product_name}
              className="w-16 h-16 rounded-xl object-cover"
            />
            <div className="flex-1 text-xs space-y-0.5">
              <p className="text-sm font-bold text-ink">{item.product_name}</p>
              <p className="text-ink-secondary">
                Qty {item.quantity} • {item.selected_size} • {item.selected_color}
              </p>
              {item.custom_text && (
                <p className="text-blush-600">Personalization: {item.custom_text}</p>
              )}
            </div>
            <span className="text-xs font-semibold text-blush-700 bg-white border border-blush-200 rounded-full px-3 py-1">
              Custom Quote
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
