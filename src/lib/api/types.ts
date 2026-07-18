export type CategorySlug =
  | 'line-storage'
  | 'hook-boxes'
  | 'lure-storage'
  | 'tools'
  | 'tackle-bags'
  | 'waterproof'
  | 'electronics';

export interface Category {
  slug: CategorySlug;
  name: string;
  tagline: string;
}

export interface Variant {
  name: string;
  options: { label: string; value: string; available: boolean }[];
}

export interface Spec {
  label: string;
  value: string;
}

export type ProductMediaRole =
  | 'packshot'
  | 'alternate'
  | 'interior'
  | 'detail'
  | 'scale'
  | 'lifestyle';

export interface ProductMedia {
  src: string;
  alt: string;
  role: ProductMediaRole;
  sourceUrl: string;
  rightsBasis: string;
  sourceWidth: number;
  sourceHeight: number;
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  category: CategorySlug;
  price: number;
  currency: 'USD';
  images: string[];
  media?: ProductMedia[];
  description: string;
  specs: Spec[];
  attributes: Record<string, string>;
  variants: Variant[];
  tags: string[];
  stock: number;
  rating: number;
  reviews: number;
}

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  image: string;
  qty: number;
  variant?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  createdAt: string;
  status: 'confirmed';
}

export interface ProductQuery {
  category?: string;
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'rating';
  search?: string;
  tag?: string;
  min?: number;
  max?: number;
}

export interface ApiClient {
  getCategories(): Promise<Category[]>;
  getProducts(opts?: ProductQuery): Promise<Product[]>;
  getProduct(id: string): Promise<Product | null>;
  register(name: string, email: string, password: string): Promise<User>;
  login(email: string, password: string): Promise<User>;
  me(): Promise<User | null>;
  logout(): Promise<void>;
  checkout(items: CartItem[], total: number): Promise<Order>;
}
