import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Injectable } from '@nestjs/common';
import type { Product, ProductRepository } from './product.repository';

@Injectable()
export class JsonProductRepository implements ProductRepository {
  private readonly products: Product[];

  constructor() {
    this.products = parseProducts(readProductCatalog());
  }

  findAll(): Product[] {
    return [...this.products];
  }

  findById(id: number): Product | undefined {
    return this.products.find((product) => product.id === id);
  }
}

export function parseProducts(value: unknown): Product[] {
  if (!Array.isArray(value) || value.some((item) => !isProduct(item))) {
    throw new Error('Product catalog data is invalid');
  }

  return value;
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
    product.name.trim().length > 0 &&
    typeof product.type === 'string' &&
    product.type.trim().length > 0 &&
    typeof product.price === 'number' &&
    Number.isFinite(product.price) &&
    typeof product.image === 'string' &&
    product.image.trim().length > 0
  );
}

function readProductCatalog(): unknown {
  const attemptedPaths: string[] = [];

  for (const path of catalogPaths()) {
    attemptedPaths.push(path);

    try {
      return JSON.parse(readFileSync(path, 'utf8')) as unknown;
    } catch (error) {
      if (!isMissingFile(error)) {
        throw error;
      }
    }
  }

  throw new Error(
    `Unable to locate products.json. Looked in: ${attemptedPaths.join(', ')}`,
  );
}

function catalogPaths(): string[] {
  const paths = [join(process.cwd(), 'src/data/products.json')];

  if (typeof __dirname !== 'undefined') {
    paths.unshift(join(__dirname, '../data/products.json'));
  }

  return paths;
}

function isMissingFile(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'ENOENT'
  );
}
