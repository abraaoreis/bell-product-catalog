import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Product } from '../../types/product';
import { WishlistDrawer } from './WishlistDrawer';

const keyboard: Product = {
  id: 4,
  name: 'Mechanical Keyboard',
  type: 'Electronics',
  price: 129.99,
  image: 'https://example.com/keyboard.jpg',
};

describe('WishlistDrawer', () => {
  it('lists a saved product and removes it', () => {
    const onRemove = vi.fn();

    render(
      <WishlistDrawer
        open
        items={[keyboard]}
        status="ready"
        loadError={null}
        pendingIds={new Set()}
        onClose={vi.fn()}
        onRetry={vi.fn()}
        onRemove={onRemove}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Wishlist' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Mechanical Keyboard' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Electronics · $129.99')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledWith(4);
  });

  it('shows an empty wishlist', () => {
    render(
      <WishlistDrawer
        open
        items={[]}
        status="ready"
        loadError={null}
        pendingIds={new Set()}
        onClose={vi.fn()}
        onRetry={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(
      screen.getByText(
        'Your wishlist is empty. Save products from the catalog to see them here.',
      ),
    ).toBeInTheDocument();
  });

  it('disables removal while a product is pending', () => {
    const onRemove = vi.fn();

    render(
      <WishlistDrawer
        open
        items={[keyboard]}
        status="ready"
        loadError={null}
        pendingIds={new Set([keyboard.id])}
        onClose={vi.fn()}
        onRetry={vi.fn()}
        onRemove={onRemove}
      />,
    );

    const button = screen.getByRole('button', { name: 'Removing...' });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('shows a load error and retries', () => {
    const onRetry = vi.fn();

    render(
      <WishlistDrawer
        open
        items={[]}
        status="error"
        loadError="Wishlist unavailable"
        pendingIds={new Set()}
        onClose={vi.fn()}
        onRetry={onRetry}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByText('Wishlist unavailable')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
