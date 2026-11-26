export interface WishlistRepository {
  listIds(): number[];
  add(productId: number): boolean;
  remove(productId: number): boolean;
  contains(productId: number): boolean;
}

export const WISHLIST_REPOSITORY = Symbol('WISHLIST_REPOSITORY');
