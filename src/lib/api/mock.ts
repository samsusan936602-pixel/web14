import {
  ApiClient,
  Product,
  Category,
  CartItem,
  User,
  Order,
  ProductQuery,
} from './types';
import { allProducts, categories } from '@/lib/data/products';

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

const USERS_KEY = 'driftline-users';
const SESSION_KEY = 'driftline-session';

type StoredUser = { user: User; password: string };

function readUsers(): Record<string, StoredUser> {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  } catch {
    return {};
  }
}

function writeUsers(u: Record<string, StoredUser>) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS_KEY, JSON.stringify(u));
}

/**
 * Mock backend. Swap this class for an HttpAdapter that hits the reserved
 * REST endpoints (see docs/api-contract.md) to go live — no UI changes needed.
 */
export class MockApi implements ApiClient {
  async getCategories(): Promise<Category[]> {
    await delay(120);
    return categories;
  }

  async getProducts(opts: ProductQuery = {}): Promise<Product[]> {
    await delay();
    let list = [...allProducts];
    if (opts.category) list = list.filter((p) => p.category === opts.category);
    if (opts.search) {
      const q = opts.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.tags.join(' ').toLowerCase().includes(q)
      );
    }
    if (opts.tag) {
      const t = opts.tag.toLowerCase();
      list = list.filter((p) => p.tags.includes(t));
    }
    if (typeof opts.min === 'number') list = list.filter((p) => p.price >= opts.min!);
    if (typeof opts.max === 'number') list = list.filter((p) => p.price <= opts.max!);
    if (opts.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (opts.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (opts.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }

  async getProduct(id: string): Promise<Product | null> {
    await delay(150);
    return allProducts.find((p) => p.id === id) || null;
  }

  async register(name: string, email: string, password: string): Promise<User> {
    await delay();
    const users = readUsers();
    const key = email.toLowerCase();
    if (users[key]) throw new Error('Account already exists');
    const user: User = {
      id: 'u_' + Math.random().toString(36).slice(2, 10),
      name,
      email,
    };
    users[key] = { user, password };
    writeUsers(users);
    if (typeof window !== 'undefined') localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  }

  async login(email: string, password: string): Promise<User> {
    await delay();
    const users = readUsers();
    const key = email.toLowerCase();
    const rec = users[key];
    if (!rec || rec.password !== password) throw new Error('Invalid credentials');
    if (typeof window !== 'undefined') localStorage.setItem(SESSION_KEY, JSON.stringify(rec.user));
    return rec.user;
  }

  async me(): Promise<User | null> {
    if (typeof window === 'undefined') return null;
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    } catch {
      return null;
    }
  }

  async logout(): Promise<void> {
    if (typeof window !== 'undefined') localStorage.removeItem(SESSION_KEY);
  }

  async checkout(items: CartItem[], total: number): Promise<Order> {
    await delay(450);
    return {
      id: 'ORD-' + Date.now().toString(36).toUpperCase(),
      items,
      total,
      createdAt: new Date().toISOString(),
      status: 'confirmed',
    };
  }
}
