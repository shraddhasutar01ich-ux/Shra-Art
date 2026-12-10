export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  icon: string;
  sort_order: number;
  subcategories?: Subcategory[];
  product_count?: number;
}

export interface Subcategory {
  id: number;
  category_id: number;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  product_count?: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  description: string;
  short_description: string;
  category_id: number;
  subcategory_id: number;
  category_name?: string;
  category_slug?: string;
  subcategory_name?: string;
  subcategory_slug?: string;
  price_inr: number;
  discount_price_inr: number | null;
  stock: number;
  images: string[];
  sizes: string[];
  colors: string[];
  occasions: string[];
  is_customizable: boolean;
  allow_photo_upload: boolean;
  custom_prompt_label: string;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  is_featured: boolean;
  is_active: boolean;
  rating_avg: number;
  rating_count: number;
  prep_days: number;
  created_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "admin";
  avatar_url: string;
  is_active: boolean;
  created_at: string;
}

export interface Address {
  id: number;
  user_id: number;
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  label: string;
  is_default: boolean;
  created_at: string;
}

export interface CartCustomization {
  selected_size: string;
  selected_color: string;
  occasion: string;
  custom_text: string;
  custom_message: string;
  custom_photo_url: string;
  delivery_date: string;
}

export interface CartItem extends CartCustomization {
  id: string | number;
  product_id: number;
  quantity: number;
  product: Product;
}

export interface Coupon {
  id: number;
  code: string;
  description: string;
  discount_type: "percent" | "flat";
  discount_value: number;
  min_order_inr: number;
  max_discount_inr: number | null;
  is_active: boolean;
  expires_at: string | null;
  used_count: number;
  created_at: string;
}

export type OrderStatus =
  | "Placed"
  | "Crafting"
  | "Packed"
  | "Shipped"
  | "Delivered"
  | "Cancellation Requested"
  | "Cancelled";

export type PaymentMethod = "razorpay" | "upi" | "card" | "netbanking" | "cod";

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  product_image: string;
  unit_price_inr: number;
  quantity: number;
  selected_size: string;
  selected_color: string;
  occasion: string;
  custom_text: string;
  custom_message: string;
  custom_photo_url: string;
  delivery_date: string;
}

export interface ShippingAddress {
  full_name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: ShippingAddress;
  subtotal_inr: number;
  discount_inr: number;
  shipping_inr: number;
  total_inr: number;
  coupon_code: string;
  payment_method: PaymentMethod;
  payment_status: "pending" | "paid" | "failed" | "refunded";
  razorpay_order_id: string;
  razorpay_payment_id: string;
  order_status: OrderStatus;
  tracking_number: string;
  cancellation_reason: string;
  cancellation_status: "none" | "requested" | "approved" | "rejected";
  notes: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface Review {
  id: number;
  product_id: number | null;
  product_name?: string;
  user_id: number | null;
  author_name: string;
  author_city: string;
  rating: number;
  comment: string;
  photo_url: string;
  is_featured: boolean;
  is_approved: boolean;
  created_at: string;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  cta_text: string;
  cta_link: string;
  image_url: string;
  badge_text: string;
  is_active: boolean;
  sort_order: number;
}

export interface StoreSettings {
  cod_enabled: boolean;
  free_shipping_threshold: number;
  shipping_charge_inr: number;
  instagram_handle: string;
  support_phone: string;
  support_email: string;
}

export interface AppNotification {
  id: number;
  user_id: number | null;
  title: string;
  body: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  occasion: string;
  message: string;
  status: string;
  created_at: string;
}
