export type Gender = "men" | "women" | "unisex" | "kids";

export interface Color {
  id: string;
  name: string;
  hex: string;
}

export interface Size {
  id: string;
  label: string; // e.g. "UK 7"
  uk: number;
  us?: number;
  eu?: number;
  cm?: number;
}

export interface ProductVariant {
  id: string;
  sku: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  sizeId: string;
  sizeLabel: string;
  pricePaise?: number; // Optional override
  compareAtPricePaise?: number;
  stockOnHand: number;
  stockReserved: number;
  availableStock: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  gender: Gender;
  basePricePaise: number;
  compareAtPricePaise?: number;
  images: string[];
  colors: Color[];
  sizes: Size[];
  rating: number;
  reviewCount: number;
  isNewArrival?: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  shortDescription: string;
  tags: string[];
}

export interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  name: string;
  brand: string;
  slug: string;
  image: string;
  color: string;
  size: string;
  unitPricePaise: number;
  unitMrpPaise: number;
  quantity: number;
  maxStock: number;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface UserAddress {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface OrderItemSnapshot {
  productName: string;
  brand: string;
  color: string;
  size: string;
  image: string;
  quantity: number;
  pricePaise: number;
}

export interface UserOrder {
  id: string;
  orderNumber: string;
  date: string;
  status: "Placed" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
  paymentMethod: "Razorpay (Online)" | "Cash On Delivery (COD)";
  paymentStatus: "Paid" | "Pending";
  totalPaise: number;
  shippingAddress: string;
  trackingNumber?: string;
  items: OrderItemSnapshot[];
}
