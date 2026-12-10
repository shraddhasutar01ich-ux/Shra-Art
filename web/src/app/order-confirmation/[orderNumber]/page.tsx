import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Package, Phone, Sparkles, Truck } from "lucide-react";
import { getOrderByNumber } from "@/lib/db";
import { OWNER_PHONE } from "@/lib/navigation-domains";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = getOrderByNumber(orderNumber);
  if (!order) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="bg-white rounded-[36px] border border-blush-200/80 shadow-soft p-7 sm:p-12 space-y-8">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-full bg-blush-100 text-blush-600 flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender-100 px-3.5 py-1 text-xs font-bold text-ink">
            <Sparkles className="w-3.5 h-3.5 text-blush-600" /> Thank You for Gifting With Shra Art
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">
            Order Confirmed!
          </h1>
          <p className="text-sm text-ink-secondary">
            Order Number: <strong className="text-blush-600">{order.order_number}</strong> •
            Tracking ID: <strong>{order.tracking_number}</strong>
          </p>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-cream-50 rounded-3xl p-5 border border-blush-200/60 text-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
              Delivering To
            </p>
            <p className="font-bold text-ink">{order.shipping_address.full_name}</p>
            <p className="text-ink-secondary">
              {order.shipping_address.line1}
              {order.shipping_address.line2 ? `, ${order.shipping_address.line2}` : ""}
            </p>
            <p className="text-ink-secondary">
              {order.shipping_address.city}, {order.shipping_address.state} -{" "}
              {order.shipping_address.pincode}
            </p>
            <p className="text-xs text-ink-muted mt-1">{order.customer_phone}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-1">
              Payment &amp; Status
            </p>
            <p className="text-ink">
              Method: <strong className="uppercase">{order.payment_method}</strong> (
              <span className="capitalize">{order.payment_status}</span>)
            </p>
            <p className="text-ink mt-0.5">
              Order Status: <strong className="text-blush-600">{order.order_status}</strong>
            </p>
            <p className="text-xs font-semibold text-blush-600 mt-2 inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              Studio Quote / Support: +91 {OWNER_PHONE}
            </p>
          </div>
        </div>

        {/* Items */}
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-ink">Handcrafted Items</h2>
          {(order.items || []).map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl border border-blush-200/60 bg-white"
            >
              <img
                src={item.product_image}
                alt={item.product_name}
                className="w-20 h-20 rounded-xl object-cover shrink-0 border border-blush-100"
              />
              <div className="flex-1 text-xs space-y-1">
                <p className="text-sm font-bold text-ink">{item.product_name}</p>
                <p className="text-ink-secondary">
                  Qty {item.quantity} • {item.selected_size} • {item.selected_color} •{" "}
                  {item.occasion}
                </p>
                {item.custom_text && (
                  <p className="text-blush-600 font-medium">Custom Text: {item.custom_text}</p>
                )}
                {item.custom_message && (
                  <p className="text-ink-muted">Gift Note: &ldquo;{item.custom_message}&rdquo;</p>
                )}
                {item.delivery_date && (
                  <p className="text-ink-muted">Target Delivery: {item.delivery_date}</p>
                )}
                {item.custom_photo_url && (
                  <img
                    src={item.custom_photo_url}
                    alt="Uploaded personalization"
                    className="w-12 h-12 rounded-lg object-cover border border-blush-200 mt-1"
                  />
                )}
              </div>
              <span className="text-xs font-semibold text-blush-700 bg-blush-50 border border-blush-200 rounded-full px-3 py-1">
                Custom Quote
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href={`/orders/${order.order_number}`}
            className="btn-berry rounded-full px-7 py-3 text-sm font-semibold inline-flex items-center gap-2"
          >
            <Truck className="w-4 h-4" /> Track This Order
          </Link>
          <Link
            href="/shop"
            className="btn-blush rounded-full px-7 py-3 text-sm font-semibold inline-flex items-center gap-2"
          >
            <Package className="w-4 h-4" /> Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
