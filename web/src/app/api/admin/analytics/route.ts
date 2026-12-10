import { NextRequest } from "next/server";
import { getDb, listAllOrders, listProducts } from "@/lib/db";
import { jsonOk, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return jsonError("Admin access required", 403);

  const db = getDb();
  const orders = listAllOrders();
  const products = listProducts({ includeInactive: true });

  const nonCancelled = orders.filter((o) => o.order_status !== "Cancelled");
  const totalRevenue = nonCancelled.reduce((sum, o) => sum + o.total_inr, 0);
  const paidRevenue = nonCancelled
    .filter((o) => o.payment_status === "paid")
    .reduce((sum, o) => sum + o.total_inr, 0);
  const totalOrders = orders.length;
  const avgOrderValue = nonCancelled.length > 0 ? Math.round(totalRevenue / nonCancelled.length) : 0;
  const pendingOrders = orders.filter((o) =>
    ["Placed", "Crafting", "Packed", "Cancellation Requested"].includes(o.order_status)
  ).length;
  const cancellationRequests = orders.filter((o) => o.cancellation_status === "requested").length;
  const lowStockProducts = products.filter((p) => p.stock <= 10).length;

  const customerCount = (
    db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'customer'").get() as { c: number }
  ).c;

  const categoryRevenue = db
    .prepare(
      `SELECT c.name as category_name, COALESCE(SUM(oi.unit_price_inr * oi.quantity), 0) as revenue,
              COALESCE(SUM(oi.quantity), 0) as units
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       LEFT JOIN order_items oi ON oi.product_id = p.id
       LEFT JOIN orders o ON o.id = oi.order_id AND o.order_status != 'Cancelled'
       GROUP BY c.id
       ORDER BY revenue DESC`
    )
    .all() as { category_name: string; revenue: number; units: number }[];

  const statusBreakdown = db
    .prepare(`SELECT order_status, COUNT(*) as count FROM orders GROUP BY order_status`)
    .all() as { order_status: string; count: number }[];

  const dailySales = db
    .prepare(
      `SELECT SUBSTR(created_at, 1, 10) as day, SUM(total_inr) as revenue, COUNT(*) as orders
       FROM orders
       WHERE order_status != 'Cancelled'
       GROUP BY SUBSTR(created_at, 1, 10)
       ORDER BY day ASC
       LIMIT 14`
    )
    .all() as { day: string; revenue: number; orders: number }[];

  const bestSelling = products
    .slice()
    .sort((a, b) => Number(b.is_best_seller) - Number(a.is_best_seller) || b.rating_count - a.rating_count)
    .slice(0, 6);

  return jsonOk({
    metrics: {
      totalRevenue,
      paidRevenue,
      totalOrders,
      avgOrderValue,
      pendingOrders,
      cancellationRequests,
      lowStockProducts,
      customerCount: Number(customerCount),
      productCount: products.length,
    },
    categoryRevenue: categoryRevenue.map((r) => ({
      category_name: String(r.category_name),
      revenue: Number(r.revenue),
      units: Number(r.units),
    })),
    statusBreakdown: statusBreakdown.map((s) => ({
      order_status: String(s.order_status),
      count: Number(s.count),
    })),
    dailySales: dailySales.map((d) => ({
      day: String(d.day),
      revenue: Number(d.revenue),
      orders: Number(d.orders),
    })),
    bestSelling,
    recentOrders: orders.slice(0, 6),
  });
}
