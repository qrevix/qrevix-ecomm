export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  categoryId: string;
  images: string[];
  stock: number;
  sku: string;
  featured: boolean;
  newArrival: boolean;
  bestseller: boolean;
  variants: {
    colors?: { name: string; hex: string; }[];
    sizes?: string[];
  };
  specs: Record<string, string>;
  rating: number;
  reviewCount: number;
}

export interface Review {
  id: string;
  productId: string;
  userName: string;
  userEmail: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
}

export const categories: Category[] = [
  {
    id: '1',
    name: 'Leather Bags',
    slug: 'leather-bags',
    description: 'Premium handcrafted leather bags',
    imageUrl: 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800'
  },
  {
    id: '2',
    name: 'Crossbody',
    slug: 'crossbody',
    description: 'Stylish crossbody bags for everyday',
    imageUrl: 'https://images.pexels.com/photos/1007018/pexels-photo-1007018.jpeg?auto=compress&cs=tinysrgb&w=800'
  },
  {
    id: '3',
    name: 'Totes',
    slug: 'totes',
    description: 'Spacious totes for work and travel',
    imageUrl: 'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=800'
  },
  {
    id: '4',
    name: 'Backpacks',
    slug: 'backpacks',
    description: 'Modern backpacks for urban living',
    imageUrl: 'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=800'
  }
];

export const products: Product[] = [
  {
    id: '1',
    name: 'Heritage Leather Tote',
    slug: 'heritage-leather-tote',
    description: 'Handcrafted from premium Italian leather, this timeless tote combines elegance with functionality. Perfect for work, travel, or everyday use.',
    price: 299.99,
    compareAtPrice: 399.99,
    categoryId: '1',
    images: [
      'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ],
    stock: 45,
    sku: 'HLT-001',
    featured: true,
    newArrival: false,
    bestseller: true,
    variants: {
      colors: [
        { name: 'Cognac', hex: '#8B4513' },
        { name: 'Black', hex: '#000000' },
        { name: 'Tan', hex: '#D2B48C' }
      ],
      sizes: ['Small', 'Medium', 'Large']
    },
    specs: {
      'Material': 'Italian Full-Grain Leather',
      'Dimensions': '15" W x 12" H x 6" D',
      'Weight': '2.1 lbs',
      'Closure': 'Magnetic Snap',
      'Interior': 'Fully Lined, Multiple Pockets'
    },
    rating: 4.8,
    reviewCount: 127
  },
  {
    id: '2',
    name: 'Minimalist Crossbody',
    slug: 'minimalist-crossbody',
    description: 'Sleek and compact crossbody bag designed for the modern minimalist. Features an adjustable strap and multiple compartments.',
    price: 149.99,
    categoryId: '2',
    images: [
      'https://images.pexels.com/photos/1007018/pexels-photo-1007018.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'https://images.pexels.com/photos/1007018/pexels-photo-1007018.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ],
    stock: 82,
    sku: 'MC-002',
    featured: false,
    newArrival: true,
    bestseller: false,
    variants: {
      colors: [
        { name: 'Black', hex: '#000000' },
        { name: 'Navy', hex: '#001f3f' },
        { name: 'Olive', hex: '#3D9970' }
      ]
    },
    specs: {
      'Material': 'Pebbled Leather',
      'Dimensions': '9" W x 7" H x 3" D',
      'Strap Drop': '22" adjustable',
      'Closure': 'Zipper'
    },
    rating: 4.6,
    reviewCount: 89
  },
  {
    id: '3',
    name: 'Urban Canvas Backpack',
    slug: 'urban-canvas-backpack',
    description: 'Durable waxed canvas backpack with leather accents. Perfect for daily commutes and weekend adventures.',
    price: 189.99,
    compareAtPrice: 229.99,
    categoryId: '4',
    images: [
      'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=1200',
      'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ],
    stock: 34,
    sku: 'UCB-003',
    featured: true,
    newArrival: true,
    bestseller: false,
    variants: {
      colors: [
        { name: 'Charcoal', hex: '#36454F' },
        { name: 'Olive', hex: '#3D9970' },
        { name: 'Navy', hex: '#001f3f' }
      ]
    },
    specs: {
      'Material': 'Waxed Canvas + Leather',
      'Dimensions': '12" W x 17" H x 6" D',
      'Capacity': '20L',
      'Laptop Sleeve': 'Fits up to 15"'
    },
    rating: 4.9,
    reviewCount: 203
  },
  {
    id: '4',
    name: 'Classic Satchel',
    slug: 'classic-satchel',
    description: 'Vintage-inspired satchel with modern functionality. Features multiple compartments and premium hardware.',
    price: 249.99,
    categoryId: '1',
    images: [
      'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ],
    stock: 56,
    sku: 'CS-004',
    featured: false,
    newArrival: false,
    bestseller: true,
    variants: {
      colors: [
        { name: 'Brown', hex: '#654321' },
        { name: 'Black', hex: '#000000' }
      ]
    },
    specs: {
      'Material': 'Full-Grain Leather',
      'Dimensions': '13" W x 10" H x 4" D',
      'Closure': 'Buckle + Magnetic',
      'Hardware': 'Antique Brass'
    },
    rating: 4.7,
    reviewCount: 156
  },
  {
    id: '5',
    name: 'Weekend Duffel',
    slug: 'weekend-duffel',
    description: 'Spacious duffel bag perfect for weekend getaways. Features leather handles and detachable shoulder strap.',
    price: 349.99,
    categoryId: '3',
    images: [
      'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ],
    stock: 23,
    sku: 'WD-005',
    featured: true,
    newArrival: false,
    bestseller: false,
    variants: {
      colors: [
        { name: 'Black', hex: '#000000' },
        { name: 'Brown', hex: '#654321' }
      ]
    },
    specs: {
      'Material': 'Canvas + Leather',
      'Dimensions': '22" W x 12" H x 10" D',
      'Capacity': '45L',
      'Weight': '3.2 lbs'
    },
    rating: 4.8,
    reviewCount: 94
  },
  {
    id: '6',
    name: 'Compact Wallet Bag',
    slug: 'compact-wallet-bag',
    description: 'Ultra-compact bag that fits essentials. Perfect for nights out or quick errands.',
    price: 89.99,
    categoryId: '2',
    images: [
      'https://images.pexels.com/photos/1007018/pexels-photo-1007018.jpeg?auto=compress&cs=tinysrgb&w=1200'
    ],
    stock: 120,
    sku: 'CWB-006',
    featured: false,
    newArrival: true,
    bestseller: false,
    variants: {
      colors: [
        { name: 'Black', hex: '#000000' },
        { name: 'Red', hex: '#FF0000' },
        { name: 'Tan', hex: '#D2B48C' }
      ]
    },
    specs: {
      'Material': 'Soft Leather',
      'Dimensions': '8" W x 5" H x 1" D',
      'Strap': 'Detachable Chain',
      'Pockets': '3 Card Slots'
    },
    rating: 4.5,
    reviewCount: 67
  }
];

export const reviews: Review[] = [
  {
    id: '1',
    productId: '1',
    userName: 'Sarah Johnson',
    userEmail: 'sarah.j@example.com',
    rating: 5,
    title: 'Absolutely stunning quality!',
    comment: 'This tote exceeded all my expectations. The leather is buttery soft yet durable, and the craftsmanship is impeccable. I use it daily for work and it still looks brand new after 3 months.',
    verifiedPurchase: true,
    helpfulCount: 45,
    createdAt: '2025-09-15T10:30:00Z'
  },
  {
    id: '2',
    productId: '1',
    userName: 'Michael Chen',
    userEmail: 'mchen@example.com',
    rating: 4,
    title: 'Great bag, runs a bit large',
    comment: 'Beautiful bag with excellent quality. My only note is that the "medium" size is quite roomy - could easily fit a laptop and more. Not a complaint, just something to be aware of when ordering.',
    verifiedPurchase: true,
    helpfulCount: 23,
    createdAt: '2025-09-10T14:20:00Z'
  },
  {
    id: '3',
    productId: '3',
    userName: 'Emma Rodriguez',
    userEmail: 'emma.r@example.com',
    rating: 5,
    title: 'Perfect commuter backpack',
    comment: 'I have been searching for the perfect backpack for months and this is it! The waxed canvas is water-resistant, it fits my 15" laptop perfectly, and looks professional enough for the office. 10/10 would recommend.',
    verifiedPurchase: true,
    helpfulCount: 67,
    createdAt: '2025-09-20T09:15:00Z'
  }
];
