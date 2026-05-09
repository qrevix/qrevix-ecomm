export interface EcommProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  categoryId: string;
  categoryName: string;
  images: string[];
  stock: number;
  unit: string;
  moq: number;
  sku: string;
  featured: boolean;
  newArrival: boolean;
  bestseller: boolean;
  variants: {
    colors?: { name: string; hex: string }[];
    sizes?: string[];
  };
  specs: Record<string, string>;
  rating: number;
  reviewCount: number;
}

export interface EcommCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  price: number;
  image: string;
  quantity: number;
  unit: string;
  moq: number;
  selectedColor?: string;
  selectedSize?: string;
}

export interface ShippingAddress {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface OrderItem {
  id?: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  unit?: string;
  image?: string;
  selectedColor?: string;
  selectedSize?: string;
}

export interface EcommOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  userId: string;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled';
  trackingUrl?: string;
  items: OrderItem[];
  shippingAddress?: ShippingAddress;
  createdAt: string;
  updatedAt: string;
}

export interface EcommReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userEmail: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
}

export function nameToSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
