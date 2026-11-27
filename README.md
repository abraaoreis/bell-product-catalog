# The Tech Library

A product catalog with an in-memory wishlist. The repo is a pnpm workspace with a React + Vite + MUI frontend and a NestJS backend.

Open the catalog, filter it by type, search by name, and save products to a wishlist. Saved items open in a side drawer and can be removed. Adding the same product twice returns `409 Conflict`.

---

## How to run

### Prerequisites

- **Node.js** >= 18
- **pnpm** 9.12 (`corepack enable`, then `corepack prepare pnpm@9.12.0 --activate`)

### Install and start

From the repository root:

```bash
pnpm install
pnpm dev
```

`pnpm dev` starts both apps. The frontend calls the API directly.

| App      | URL                       | What it serves                         |
| -------- | ------------------------- | -------------------------------------- |
| Frontend | http://localhost:5173     | Catalog UI                             |
| Backend  | http://localhost:3000/api | Store name, products, and wishlist API |

Leave both processes running. The wishlist lives in memory, so restarting the backend clears it.

### Run one app

```bash
pnpm dev:backend
pnpm dev:frontend
```

### Check the project

```bash
pnpm test          # Vitest, backend and frontend
pnpm lint          # ESLint
pnpm format:check  # Prettier
pnpm build         # Nest build and Vite production build
```

`pnpm format` writes Prettier formatting. Frontend tests use Vitest and Testing Library. Backend tests use Vitest.

---

## Using the app

1. The header shows the store name from `GET /api/store-name` and a wishlist count.
2. The catalog lists the 10 products in `apps/backend/src/data/products.json`.
3. **All types**, **Books**, **Clothing**, and **Electronics** filter immediately.
4. The search field updates as you type. The list updates 300ms after you pause.
5. **Add to wishlist** saves the product. The button becomes **Remove**.
6. **Wishlist** opens the saved items. **Remove** deletes one. An empty wishlist explains how to add items.

If the catalog or wishlist fails to load, the screen shows the error and a **Retry** button.

---

## API

All routes use the `/api` prefix. CORS allows `http://localhost:5173`.

| Method   | Path                       | Success | Notes                                                                          |
| -------- | -------------------------- | ------- | ------------------------------------------------------------------------------ |
| `GET`    | `/api/store-name`          | `200`   | `{ "name": "The Tech Library" }`                                               |
| `GET`    | `/api/products`            | `200`   | Optional `type` and `search` query params. `type=all` returns every product.  |
| `GET`    | `/api/wishlist`            | `200`   | Products currently saved.                                                      |
| `POST`   | `/api/wishlist`            | `201`   | Body `{ "productId": 8 }`. `productId` must be a positive integer.             |
| `DELETE` | `/api/wishlist/:productId` | `204`   | Removes that product.                                                          |

`POST /api/wishlist` returns `400` for an invalid id, `404` when the product is not in the catalog, and `409` when it is already in the wishlist. `DELETE` returns `404` when the product is missing from the catalog or the wishlist.

```bash
curl http://localhost:3000/api/products?type=Books
curl -X POST http://localhost:3000/api/wishlist \
  -H 'Content-Type: application/json' \
  -d '{"productId":8}'
```

---

## Project structure

```
├── apps/
│   ├── backend/                         # NestJS API
│   │   └── src/
│   │       ├── data/products.json       # 10 products
│   │       ├── products/                # ProductRepository, JSON catalog, filters
│   │       └── wishlist/                # In-memory WishlistRepository and HTTP API
│   └── frontend/                        # React + Vite + MUI
│       └── src/
│           ├── api/                     # HTTP client
│           ├── features/catalog/        # useCatalog and catalog views
│           ├── features/wishlist/       # useWishlist and wishlist drawer
│           ├── features/store/          # useStoreName and app header
│           ├── utils/debounce.ts        # Search debounce
│           └── App.tsx                  # Composes hooks and views
├── tsconfig.base.json
└── pnpm-workspace.yaml
```

The backend keeps data access behind repository interfaces. The frontend keeps loading, filtering, and wishlist actions in hooks. Components only render the props they receive.

---

## Decisions

- `JsonProductRepository` reads `products.json`. `InMemoryWishlistRepository` stores product ids for the life of the server process.
- The UI filters the loaded catalog. The products API accepts the same `type` and `search` filters for callers that do not want the full list.
- Search text is debounced by 300ms. Type filters apply on click.
- Product types on the client are duplicated from the backend response shape. A shared package would be the next step if more clients appeared.
- No extra UI libraries were added. Layout and feedback use Material UI.

### Beyond the core catalog

- Wishlist drawer with the saved products.
- Remove from a product card or from the drawer.
- Search by product name.
- Duplicate adds return `409` and the screen shows that message.

---

## AI assistance

AI assistance was used in Cursor to scaffold the catalog, tests, search debounce, and this README. The prompts are listed below so the work can be reviewed and explained.

### 1 — 2026-11-26

**Prompt:** Create register prompt on readme.md

**Purpose:** Add this register so every AI prompt used on the challenge is documented in the README.

### 2 — 2026-11-26

**Prompt:**

> #Backend
> - Organize backend using repository pattern
> #Frontend
> - Split logical part and design part for example we have a hook to implement logical part and other tsx file to design part.

**Purpose:** Build the catalog and in-memory wishlist with repository interfaces on the backend, and hooks for behavior with presentational components on the frontend.

### 3 — 2026-11-26

**Prompt:**

> #Test
> - Add focused Vitest unit tests for the wishlist service (add, duplicate, remove, not found) and the product filters.
> - Update `App.test.tsx` and add tests for the hooks and the key components.

**Purpose:** Cover wishlist rules, catalog filtering, hook behavior, and the main screens with focused Vitest tests.

### 4 — 2026-11-26

**Prompt:**

> #Frontend
> - add debounce function to input text search product

**Purpose:** Debounce the product search field so the catalog updates after the user pauses typing.

### 5 — 2026-11-26

**Prompt:**

> #Config
> - update the readme.md from project and how to run
> - create commits with rules feat fix chore test and hotfix
> - define fe ( frontend ) and be ( backend ) to specify the development 

**Purpose:** Rewrite the README so it describes the finished catalog and the commands used to run it.
