import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product } from './product.repository';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

const products: Product[] = [
  {
    id: 2,
    name: 'Mechanical Keyboard',
    type: 'Electronics',
    price: 129.99,
    image: 'https://example.com/keyboard.jpg',
  },
];

describe('ProductsController', () => {
  const findAll = vi.fn().mockReturnValue(products);
  let controller: ProductsController;

  beforeEach(async () => {
    findAll.mockClear();

    const module = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [{ provide: ProductsService, useValue: { findAll } }],
    }).compile();

    controller = module.get(ProductsController);
  });

  it('passes the first type and search query values to the service', () => {
    expect(controller.findAll(['Electronics', 'Books'], 'key')).toEqual(
      products,
    );
    expect(findAll).toHaveBeenCalledWith({
      type: 'Electronics',
      search: 'key',
    });
  });
});
