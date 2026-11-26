import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Product } from '../../types/product';
import { ProductCard } from './ProductCard';

const product: Product = {
  id: 8,
  name: 'Clean Code',
  type: 'Books',
  price: 34.99,
  image: 'https://example.com/clean.jpg',
};

function renderCard(
  overrides: Partial<{
    isWishlisted: boolean;
    isPending: boolean;
    actionsDisabled: boolean;
    onAdd: (productId: number) => void;
    onRemove: (productId: number) => void;
  }> = {},
) {
  const onAdd = overrides.onAdd ?? vi.fn();
  const onRemove = overrides.onRemove ?? vi.fn();

  render(
    <ProductCard
      product={product}
      isWishlisted={overrides.isWishlisted ?? false}
      isPending={overrides.isPending ?? false}
      actionsDisabled={overrides.actionsDisabled ?? false}
      onAdd={onAdd}
      onRemove={onRemove}
    />,
  );

  return { onAdd, onRemove };
}

describe('ProductCard', () => {
  it('shows the product and asks to add it', () => {
    const { onAdd } = renderCard();

    expect(
      screen.getByRole('heading', { name: 'Clean Code' }),
    ).toBeInTheDocument();
    expect(screen.getByText('$34.99')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Clean Code' })).toHaveAttribute(
      'src',
      product.image,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Add to wishlist Clean Code' }),
    );
    expect(onAdd).toHaveBeenCalledWith(8);
  });

  it('removes a saved product and disables the button while that is pending', () => {
    const { onRemove } = renderCard({ isWishlisted: true, isPending: true });
    const button = screen.getByRole('button', {
      name: 'Removing... Clean Code',
    });

    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('disables adding until wishlist actions are available', () => {
    const { onAdd } = renderCard({ actionsDisabled: true });

    fireEvent.click(
      screen.getByRole('button', { name: 'Add to wishlist Clean Code' }),
    );
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('replaces a broken image with the product type', () => {
    renderCard();

    fireEvent.error(screen.getByRole('img', { name: 'Clean Code' }));

    expect(
      screen.queryByRole('img', { name: 'Clean Code' }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByText('Books').length).toBeGreaterThan(0);
  });
});
