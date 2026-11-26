import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import type {
  Product,
  ProductRepository,
} from '../products/product.repository';
import { InMemoryWishlistRepository } from './in-memory-wishlist.repository';
import { WishlistService } from './wishlist.service';

const keyboard: Product = {
  id: 4,
  name: 'Mechanical Keyboard',
  type: 'Electronics',
  price: 129.99,
  image: 'https://example.com/keyboard.jpg',
};

function productRepository(): ProductRepository {
  return {
    findAll: () => [keyboard],
    findById: (id) => (id === keyboard.id ? keyboard : undefined),
  };
}

function createService() {
  return new WishlistService(
    productRepository(),
    new InMemoryWishlistRepository(),
  );
}

function catchError(run: () => void): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }

  throw new Error('Expected the call to throw');
}

describe('WishlistService', () => {
  describe('add', () => {
    it('saves a catalog product and returns it', () => {
      const service = createService();

      expect(service.add(keyboard.id)).toEqual(keyboard);
      expect(service.list()).toEqual([keyboard]);
    });

    it('rejects a product id that is not a positive integer', () => {
      const service = createService();

      expect(catchError(() => service.add('4'))).toBeInstanceOf(
        BadRequestException,
      );
      expect(service.list()).toEqual([]);
    });
  });

  describe('duplicate', () => {
    it('rejects a product that is already in the wishlist', () => {
      const service = createService();
      service.add(keyboard.id);

      const error = catchError(() => service.add(keyboard.id));

      expect(error).toBeInstanceOf(ConflictException);
      expect((error as ConflictException).message).toBe(
        'Product 4 is already in the wishlist',
      );
      expect(service.list()).toEqual([keyboard]);
    });
  });

  describe('remove', () => {
    it('removes a saved product from the wishlist', () => {
      const service = createService();
      service.add(keyboard.id);

      service.remove(keyboard.id);

      expect(service.list()).toEqual([]);
    });
  });

  describe('not found', () => {
    it('rejects an add when the product is not in the catalog', () => {
      const service = createService();
      const error = catchError(() => service.add(99));

      expect(error).toBeInstanceOf(NotFoundException);
      expect((error as NotFoundException).message).toBe(
        'Product 99 was not found',
      );
    });

    it('rejects removal when the product is not wishlisted', () => {
      const service = createService();
      const error = catchError(() => service.remove(keyboard.id));

      expect(error).toBeInstanceOf(NotFoundException);
      expect((error as NotFoundException).message).toBe(
        'Product 4 is not in the wishlist',
      );
    });

    it('rejects removal when the product is not in the catalog', () => {
      const service = createService();
      const error = catchError(() => service.remove(99));

      expect(error).toBeInstanceOf(NotFoundException);
      expect((error as NotFoundException).message).toBe(
        'Product 99 was not found',
      );
    });
  });
});
