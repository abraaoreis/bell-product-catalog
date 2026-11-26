import { describe, expect, it } from 'vitest';
import { InMemoryWishlistRepository } from './in-memory-wishlist.repository';

describe('InMemoryWishlistRepository', () => {
  it('adds, lists, and removes product ids without storing duplicates', () => {
    const repository = new InMemoryWishlistRepository();

    expect(repository.add(4)).toBe(true);
    expect(repository.add(4)).toBe(false);
    expect(repository.listIds()).toEqual([4]);
    expect(repository.contains(4)).toBe(true);

    expect(repository.remove(4)).toBe(true);
    expect(repository.remove(4)).toBe(false);
    expect(repository.listIds()).toEqual([]);
  });

  it('returns a copy of the stored ids', () => {
    const repository = new InMemoryWishlistRepository();
    repository.add(1);

    const ids = repository.listIds();
    ids.push(2);

    expect(repository.listIds()).toEqual([1]);
  });
});
