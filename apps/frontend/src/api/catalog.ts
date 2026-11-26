import { parseProduct, parseProductList, type Product } from '../types/product';
import { apiRequest } from './http';

export function fetchStoreName(
  signal?: AbortSignal,
): Promise<{ name: string }> {
  return apiRequest<{ name: string }>('/store-name', { signal });
}

export function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  return apiRequest<unknown>('/products', { signal }).then(parseProductList);
}

export function fetchWishlist(signal?: AbortSignal): Promise<Product[]> {
  return apiRequest<unknown>('/wishlist', { signal }).then(parseProductList);
}

export function addWishlistItem(productId: number): Promise<Product> {
  return apiRequest<unknown>('/wishlist', {
    method: 'POST',
    body: JSON.stringify({ productId }),
  }).then(parseProduct);
}

export function removeWishlistItem(productId: number): Promise<void> {
  return apiRequest<void>(`/wishlist/${productId}`, { method: 'DELETE' });
}
