# API Contract — Driftline (Frontend → Backend)

The site is a **pure static export** and currently runs entirely on a client-side
mock (`src/lib/api/mock.ts`). All data access goes through a single interface
(`src/lib/api/types.ts` → `ApiClient`), so connecting a real backend requires
**no UI changes** — only swapping the adapter.

## Current architecture
```
UI components
   ↓
useCart / useAuth / useUI  (Zustand stores)
   ↓
api  (src/lib/api/client.ts)  ← single entry point
   ↓
MockApi  (src/lib/api/mock.ts)  ← swap this for HttpApi
   ↓
(window.localStorage for auth/session; in-memory catalog for products)
```

## Reserved REST endpoints
When a real backend is added, implement these (base URL from `NEXT_PUBLIC_API_URL`):

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| POST | `/api/auth/register` | Create account | `{ name, email, password }` | `User` |
| POST | `/api/auth/login` | Authenticate | `{ email, password }` | `User` |
| POST | `/api/auth/logout` | End session | — | `204` |
| GET | `/api/auth/me` | Current user | — | `User \| null` |
| GET | `/api/categories` | Category list | — | `Category[]` |
| GET | `/api/products` | List products | query: `category, sort, search, tag, min, max` | `Product[]` |
| GET | `/api/products/:id` | Single product | — | `Product` |
| POST | `/api/checkout` | Create order (mock pay) | `{ items, total }` | `Order` |

(Orders list `/api/orders/:id` can be added later; the prototype keeps orders client-side.)

## How to connect a real backend
1. Create `src/lib/api/http.ts`:
```ts
import { ApiClient, Product, Category, CartItem, User, Order, ProductQuery } from './types';

export class HttpApi implements ApiClient {
  private base = process.env.NEXT_PUBLIC_API_URL!;
  async getProducts(o: ProductQuery = {}) {
    const q = new URLSearchParams(o as any).toString();
    const r = await fetch(`${this.base}/products?${q}`);
    return r.json();
  }
  // ...implement remaining methods with fetch(...)
}
```
2. In `src/lib/api/client.ts`, change one line:
```ts
export const api: ApiClient = new HttpApi(); // was: new MockApi()
```
3. Set `NEXT_PUBLIC_API_URL` and rebuild. No component changes needed.

## Data models
See `src/lib/api/types.ts`: `Product`, `Category`, `Variant`, `Spec`,
`CartItem`, `User`, `Order`, `ProductQuery`. The mock catalog
(`src/lib/data/products.ts`) follows these shapes and is safe to replace with a
real API response.
