// Shared API types (mirrors what the Express API returns).

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  fileType: string;
  tags: string[];
  thumbnail: string;
  previewUrl: string;
  discountPercent: number;
  sellerId: string;
  sellerName?: string; // display name, joined in by GET /api/products/:id
  status: string;
  rejectionReason?: string;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  featured?: boolean;
  createdAt: string;
}

export interface Paged<T> {
  products?: T[];
  orders?: T[];
  reviews?: T[];
  users?: T[];
  applications?: T[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
}

export interface Review {
  id: string;
  productId: string;
  buyerId: string;
  rating: number;
  comment: string;
  buyerName?: string;
  buyerImage?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  buyerId: string;
  buyerName?: string;
  items: {
    productId: string;
    name: string;
    sellerId: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
  subtotal: number;
  couponCode: string | null;
  discount: number;
  finalAmount: number;
  status: string;
  stripeSessionId: string | null;
  createdAt: string;
  paidAt?: string | null;
}

export interface Creator {
  sellerId: string;
  name: string;
  image: string;
  productCount: number;
  totalSales: number;
  avgRating: number;
}

export interface HomeData {
  featured: Product[];
  trending: Product[];
  recent: Product[];
  creators: Creator[];
  reviews: Review[];
}

export interface Coupon {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  expiresAt: string | null;
  usageLimit: number | null;
  usedCount: number;
  usedBy: string[];
  isActive: boolean;
}
