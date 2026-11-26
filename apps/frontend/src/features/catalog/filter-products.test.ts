import { describe, expect, it } from 'vitest';
import type { Product } from '../../types/product';
import { collectProductTypes, filterProducts } from './filter-products';

const products: Product[] = [
  {
    id: 1,
    name: 'Clean Code',
    type: 'Books',
    price: 34.99,
    image: 'https://example.com/clean.jpg',
  },
  {
    id: 2,
    name: 'Mechanical Keyboard',
    type: 'Electronics',
    price: 129.99,
    image: 'https://example.com/keyboard.jpg',
  },
  {
    id: 3,
    name: 'Cotton T-Shirt',
    type: 'Clothing',
    price: 19.99,
    image: 'https://example.com/shirt.jpg',
  },
];

describe('filterProducts', () => {
  it('returns every product when the type is all and the search is blank', () => {
    expect(filterProducts(products, 'all', '   ')).toEqual(products);
    expect(filterProducts(products, '', '')).toEqual(products);
  });

  it('filters by type without caring about case', () => {
    expect(
      filterProducts(products, ' books ', '').map((product) => product.id),
    ).toEqual([1]);
  });

  it('filters by a partial product name', () => {
    expect(filterProducts(products, 'all', 'KEY')).toEqual([products[1]]);
  });

  it('applies type and search together', () => {
    expect(filterProducts(products, 'Electronics', 'code')).toEqual([]);
    expect(filterProducts(products, 'Books', 'clean')).toEqual([products[0]]);
  });
});

describe('collectProductTypes', () => {
  it('returns each type once, sorted', () => {
    expect(collectProductTypes(products)).toEqual([
      'Books',
      'Clothing',
      'Electronics',
    ]);
  });
});
