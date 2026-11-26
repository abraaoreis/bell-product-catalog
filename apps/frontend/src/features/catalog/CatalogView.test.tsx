import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Product } from '../../types/product';
import { CatalogView } from './CatalogView';

const products: Product[] = [
  {
    id: 8,
    name: 'Clean Code',
    type: 'Books',
    price: 34.99,
    image: 'https://example.com/clean.jpg',
  },
];

describe('CatalogView', () => {
  it('renders products and reports add, filter, and search actions', () => {
    const onAdd = vi.fn();
    const onTypeFilterChange = vi.fn();
    const onSearchChange = vi.fn();

    render(
      <CatalogView
        products={products}
        totalCount={10}
        types={['Books']}
        typeFilter="all"
        search=""
        status="ready"
        errorMessage={null}
        actionError={null}
        pendingIds={new Set()}
        wishlistedIds={new Set()}
        wishlistStatus="ready"
        onTypeFilterChange={onTypeFilterChange}
        onSearchChange={onSearchChange}
        onRetry={vi.fn()}
        onAdd={onAdd}
        onRemove={vi.fn()}
        onDismissActionError={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Clean Code' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1 of 10 products')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Add to wishlist Clean Code' }),
    );
    expect(onAdd).toHaveBeenCalledWith(8);

    fireEvent.click(screen.getByRole('button', { name: 'Books' }));
    expect(onTypeFilterChange).toHaveBeenCalledWith('Books');

    fireEvent.change(screen.getByLabelText('Search products'), {
      target: { value: 'clean' },
    });
    expect(onSearchChange).toHaveBeenCalledWith('clean');
  });

  it('shows an empty state and a retry action', () => {
    const onRetry = vi.fn();

    const { rerender } = render(
      <CatalogView
        products={[]}
        totalCount={10}
        types={[]}
        typeFilter="Books"
        search="missing"
        status="ready"
        errorMessage={null}
        actionError={null}
        pendingIds={new Set()}
        wishlistedIds={new Set()}
        wishlistStatus="ready"
        onTypeFilterChange={vi.fn()}
        onSearchChange={vi.fn()}
        onRetry={onRetry}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onDismissActionError={vi.fn()}
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      'No products match your filters.',
    );

    rerender(
      <CatalogView
        products={[]}
        totalCount={0}
        types={[]}
        typeFilter="all"
        search=""
        status="error"
        errorMessage="Failed to load products"
        actionError={null}
        pendingIds={new Set()}
        wishlistedIds={new Set()}
        wishlistStatus="ready"
        onTypeFilterChange={vi.fn()}
        onSearchChange={vi.fn()}
        onRetry={onRetry}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onDismissActionError={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
