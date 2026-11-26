import { describe, expect, it } from 'vitest';
import type { Product, ProductRepository } from './product.repository';
import { ProductsService } from './products.service';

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
];

function repository(): ProductRepository {
  return {
    findAll: () => products,
    findById: (id) => products.find((product) => product.id === id),
  };
}

describe('ProductsService filters', () => {
  const service = new ProductsService(repository());

  it('returns the full catalog when no filters are set', () => {
    expect(service.findAll()).toEqual(products);
  });

  it('filters by type without caring about case', () => {
    expect(service.findAll({ type: ' books ' })).toEqual([products[0]]);
  });

  it('treats "all" as no type filter', () => {
    expect(service.findAll({ type: 'all' })).toEqual(products);
  });

  it('filters by a partial product name', () => {
    expect(service.findAll({ search: '  KEY  ' })).toEqual([products[1]]);
  });

  it('applies type and search together', () => {
    expect(service.findAll({ type: 'Books', search: 'keyboard' })).toEqual([]);
    expect(service.findAll({ type: 'Books', search: 'clean' })).toEqual([
      products[0],
    ]);
  });
});
