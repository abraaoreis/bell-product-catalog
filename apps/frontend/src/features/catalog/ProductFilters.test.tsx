import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProductFilters } from './ProductFilters';

describe('ProductFilters', () => {
  it('marks the selected type and reports type and search changes', () => {
    const onTypeFilterChange = vi.fn();
    const onSearchChange = vi.fn();

    render(
      <ProductFilters
        types={['Electronics', 'Books']}
        typeFilter="Books"
        search="clean"
        onTypeFilterChange={onTypeFilterChange}
        onSearchChange={onSearchChange}
      />,
    );

    expect(screen.getByRole('button', { name: 'Books' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'All types' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByLabelText('Search products')).toHaveValue('clean');

    fireEvent.click(screen.getByRole('button', { name: 'Electronics' }));
    expect(onTypeFilterChange).toHaveBeenCalledWith('Electronics');

    fireEvent.change(screen.getByLabelText('Search products'), {
      target: { value: 'code' },
    });
    expect(onSearchChange).toHaveBeenCalledWith('code');
  });
});
