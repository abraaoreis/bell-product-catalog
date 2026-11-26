import type { Product } from '../../types/product';

export function filterProducts(
  products: Product[],
  typeFilter: string,
  search: string,
): Product[] {
  const type = typeFilter.trim().toLowerCase();
  const term = search.trim().toLowerCase();

  return products.filter((product) => {
    const matchesType =
      type.length === 0 ||
      type === 'all' ||
      product.type.toLowerCase() === type;
    const matchesSearch =
      term.length === 0 || product.name.toLowerCase().includes(term);

    return matchesType && matchesSearch;
  });
}

export function collectProductTypes(products: Product[]): string[] {
  return [...new Set(products.map((product) => product.type))].sort(
    (left, right) => left.localeCompare(right),
  );
}
