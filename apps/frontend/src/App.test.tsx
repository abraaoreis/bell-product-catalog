import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import App from './App';
import { SEARCH_DEBOUNCE_MS } from './features/catalog/useCatalog';
import type { Product } from './types/product';

const products: Product[] = [
  {
    id: 1,
    name: 'Wireless Headphones',
    type: 'Electronics',
    price: 79.99,
    image: 'https://example.com/headphones.jpg',
  },
  {
    id: 8,
    name: 'Clean Code',
    type: 'Books',
    price: 34.99,
    image: 'https://example.com/clean.jpg',
  },
];

const api = {
  failNextProducts: false,
  rejectAdd: false,
};

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  };
}

function installFetch() {
  const saved: Product[] = [];

  globalThis.fetch = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? 'GET';

      if (url.endsWith('/store-name')) {
        return jsonResponse({ name: 'The Tech Library' });
      }

      if (url.endsWith('/products')) {
        if (api.failNextProducts) {
          api.failNextProducts = false;
          return jsonResponse({ message: 'Catalog unavailable' }, 500);
        }

        return jsonResponse(products);
      }

      if (url.endsWith('/wishlist') && method === 'GET') {
        return jsonResponse(saved);
      }

      if (url.endsWith('/wishlist') && method === 'POST') {
        const body = JSON.parse(String(init?.body)) as { productId: number };

        if (api.rejectAdd) {
          return jsonResponse(
            { message: `Product ${body.productId} is already in the wishlist` },
            409,
          );
        }

        const product = products.find((item) => item.id === body.productId);

        if (!product) {
          return jsonResponse({ message: 'Product was not found' }, 404);
        }

        saved.push(product);
        return jsonResponse(product, 201);
      }

      if (method === 'DELETE') {
        const productId = Number(url.split('/').pop());
        const index = saved.findIndex((item) => item.id === productId);

        if (index >= 0) {
          saved.splice(index, 1);
        }

        return jsonResponse(null, 204);
      }

      throw new Error(`Unhandled ${method} ${url}`);
    },
  ) as unknown as typeof fetch;
}

describe('App', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    api.failNextProducts = false;
    api.rejectAdd = false;
    installFetch();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('fetches and displays the store name in the app bar', async () => {
    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'The Tech Library' }),
      ).toBeInTheDocument();
    });

    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/store-name',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('filters the catalog by type and search', async () => {
    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Clean Code' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Books' }));

    expect(screen.getByText('1 of 2 products')).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Wireless Headphones' }),
    ).not.toBeInTheDocument();

    vi.useFakeTimers();
    fireEvent.change(screen.getByLabelText('Search products'), {
      target: { value: 'zzz' },
    });

    expect(screen.getByLabelText('Search products')).toHaveValue('zzz');
    expect(
      screen.getByRole('heading', { name: 'Clean Code' }),
    ).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS);
    });

    expect(
      screen.getByText('No products match your filters.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Clean Code' }),
    ).not.toBeInTheDocument();
  });

  it('adds a product and removes it from the wishlist', async () => {
    render(<App />);

    const addButton = await screen.findByRole('button', {
      name: 'Add to wishlist Clean Code',
    });
    await waitFor(() => expect(addButton).toBeEnabled());
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Remove Clean Code' }),
      ).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole('button', { name: 'Open wishlist, 1 item' }),
    );
    expect(
      screen.getByRole('heading', { name: 'Wishlist' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(
      await screen.findByText(
        'Your wishlist is empty. Save products from the catalog to see them here.',
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(
      await screen.findByRole('button', { name: 'Open wishlist, 0 items' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Add to wishlist Clean Code' }),
    ).toBeInTheDocument();
  });

  it('shows a catalog error and recovers when retry succeeds', async () => {
    api.failNextProducts = true;
    render(<App />);

    expect(await screen.findByText('Catalog unavailable')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(
      await screen.findByRole('heading', { name: 'Wireless Headphones' }),
    ).toBeInTheDocument();
  });

  it('shows the server message when a product is already wishlisted', async () => {
    api.rejectAdd = true;
    render(<App />);

    const addButton = await screen.findByRole('button', {
      name: 'Add to wishlist Clean Code',
    });
    await waitFor(() => expect(addButton).toBeEnabled());
    fireEvent.click(addButton);

    expect(
      await screen.findByText('Product 8 is already in the wishlist'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Add to wishlist Clean Code' }),
    ).toBeEnabled();
  });
});
