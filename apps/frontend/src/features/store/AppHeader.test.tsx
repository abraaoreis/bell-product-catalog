import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppHeader } from './AppHeader';

describe('AppHeader', () => {
  it('shows the store name, wishlist count, and a load warning', () => {
    const onOpenWishlist = vi.fn();

    render(
      <AppHeader
        storeName="The Tech Library"
        wishlistCount={1}
        errorMessage="Store unavailable"
        onOpenWishlist={onOpenWishlist}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'The Tech Library' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Store unavailable')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Open wishlist, 1 item' }),
    );
    expect(onOpenWishlist).toHaveBeenCalledOnce();
  });

  it('uses a fallback title when the store name has not loaded', () => {
    render(
      <AppHeader
        storeName=""
        wishlistCount={0}
        errorMessage={null}
        onOpenWishlist={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Store' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Open wishlist, 0 items' }),
    ).toBeInTheDocument();
  });
});
