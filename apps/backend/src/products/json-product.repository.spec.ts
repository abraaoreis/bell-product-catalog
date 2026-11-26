import { describe, expect, it } from 'vitest';
import {
  JsonProductRepository,
  parseProducts,
} from './json-product.repository';

describe('JsonProductRepository', () => {
  const repository = new JsonProductRepository();

  it('loads every product from the catalog file', () => {
    const products = repository.findAll();

    expect(products).toHaveLength(10);
    expect(products[0]).toMatchObject({
      id: 1,
      name: 'Wireless Headphones',
      type: 'Electronics',
    });
  });

  it('finds a product by id', () => {
    expect(repository.findById(8)?.name).toBe('Clean Code');
    expect(repository.findById(999)).toBeUndefined();
  });

  it('returns a copy so callers cannot change the stored catalog', () => {
    const products = repository.findAll();
    products.pop();

    expect(repository.findAll()).toHaveLength(10);
  });
});

describe('parseProducts', () => {
  it('rejects a catalog entry that is missing a name', () => {
    expect(() =>
      parseProducts([
        { id: 1, type: 'Books', price: 10, image: 'https://example.com/a.jpg' },
      ]),
    ).toThrow('Product catalog data is invalid');
  });
});
