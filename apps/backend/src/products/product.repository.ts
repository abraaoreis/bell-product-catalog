export interface Product {
  id: number;
  name: string;
  type: string;
  price: number;
  image: string;
}

export interface ProductRepository {
  findAll(): Product[];
  findById(id: number): Product | undefined;
}

export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY');
