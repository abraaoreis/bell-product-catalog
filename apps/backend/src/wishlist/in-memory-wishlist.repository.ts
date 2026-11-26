import { Injectable } from '@nestjs/common';
import type { WishlistRepository } from './wishlist.repository';

@Injectable()
export class InMemoryWishlistRepository implements WishlistRepository {
  private readonly productIds: number[] = [];

  listIds(): number[] {
    return [...this.productIds];
  }

  add(productId: number): boolean {
    if (this.productIds.includes(productId)) {
      return false;
    }

    this.productIds.push(productId);
    return true;
  }

  remove(productId: number): boolean {
    const index = this.productIds.indexOf(productId);

    if (index === -1) {
      return false;
    }

    this.productIds.splice(index, 1);
    return true;
  }

  contains(productId: number): boolean {
    return this.productIds.includes(productId);
  }
}
