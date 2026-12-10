export interface MobileCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  product_count?: number;
  subcategories?: { id: number; name: string; slug: string; description: string }[];
}

export interface MobileProduct {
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
  rating_avg: number;
  rating_count: number;
  prep_days: number;
}

export interface MobileUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "admin";
}

export interface MobileCartItem {
  id: string | number;
  product_id: number;
  quantity: number;
  selected_size: string;
  selected_color: string;
  occasion: string;
  custom_text: string;
  custom_message: string;
  custom_photo_url: string;
  delivery_date: string;
  product: MobileProduct;
}

export interface MobileBanner {
  id: number;
  title: string;
  subtitle: string;
  cta_text: string;
  image_url: string;
  badge_text: string;
}

export interface MobileReview {
  id: number;
  author_name: string;
  author_city: string;
  rating: number;
  comment: string;
}

export interface MobileOrder {
  id: number;
  order_number: string;
  total_inr: number;
  subtotal_inr: number;
  discount_inr: number;
  shipping_inr: number;
  payment_method: string;
  payment_status: string;
  order_status: string;
  tracking_number: string;
  cancellation_status: string;
  cancellation_reason: string;
  created_at: string;
  shipping_address: {
    full_name: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items?: {
    id: number;
    product_name: string;
    product_image: string;
    unit_price_inr: number;
    quantity: number;
    selected_size: string;
    selected_color: string;
    custom_text: string;
    delivery_date: string;
  }[];
}

export interface MobileNotification {
  id: number;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
}

export interface MobileStoreSettings {
  cod_enabled: boolean;
  free_shipping_threshold: number;
  shipping_charge_inr: number;
}
