import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '../products/product.repository';
import { WishlistController } from './wishlist.controller';
import { WishlistService } from './wishlist.service';

const keyboard: Product = {
  id: 4,
  name: 'Mechanical Keyboard',
  type: 'Electronics',
  price: 129.99,
  image: 'https://example.com/keyboard.jpg',
};

describe('WishlistController', () => {
  const list = vi.fn().mockReturnValue([keyboard]);
  const add = vi.fn().mockReturnValue(keyboard);
  const remove = vi.fn();
  let controller: WishlistController;

  beforeEach(async () => {
    list.mockClear();
    add.mockClear();
    remove.mockClear();

    const module = await Test.createTestingModule({
      controllers: [WishlistController],
      providers: [
        { provide: WishlistService, useValue: { list, add, remove } },
      ],
    }).compile();

    controller = module.get(WishlistController);
  });

  it('returns the wishlist from the service', () => {
    expect(controller.list()).toEqual([keyboard]);
  });

  it('adds the product id from the request body', () => {
    expect(controller.add({ productId: 4 })).toEqual(keyboard);
    expect(add).toHaveBeenCalledWith(4);
  });

  it('passes an empty body through as a missing product id', () => {
    controller.add(undefined);
    expect(add).toHaveBeenCalledWith(undefined);
  });

  it('removes a product by route id', () => {
    controller.remove(4);
    expect(remove).toHaveBeenCalledWith(4);
  });
});
