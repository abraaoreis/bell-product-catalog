export interface Product {
  id: number;
  name: string;
  type: string;
  price: number;
  image: string;
}

export function parseProduct(value: unknown): Product {
  if (!isProduct(value)) {
    throw new Error('Unexpected product response');
  }

  return value;
}

export function parseProductList(value: unknown): Product[] {
  if (!Array.isArray(value)) {
    throw new Error('Unexpected product response');
  }

  return value.map((item) => parseProduct(item));
}

function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const product = value as Record<string, unknown>;

  return (
    typeof product.id === 'number' &&
    Number.isInteger(product.id) &&
    typeof product.name === 'string' &&
    typeof product.type === 'string' &&
    typeof product.price === 'number' &&
    Number.isFinite(product.price) &&
    typeof product.image === 'string'
  );
}
