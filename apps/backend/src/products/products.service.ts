import { Inject, Injectable } from '@nestjs/common';
import {
  PRODUCT_REPOSITORY,
  type Product,
  type ProductRepository,
} from './product.repository';

export interface ProductQuery {
  type?: string;
  search?: string;
}

@Injectable()
export class ProductsService {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
  ) {}

  findAll(query: ProductQuery = {}): Product[] {
    const type = query.type?.trim().toLowerCase();
    const search = query.search?.trim().toLowerCase();

    return this.productRepository.findAll().filter((product) => {
      const matchesType =
        !type || type === 'all' || product.type.toLowerCase() === type;
      const matchesSearch =
        !search || product.name.toLowerCase().includes(search);

      return matchesType && matchesSearch;
    });
  }

  findById(id: number): Product | undefined {
    return this.productRepository.findById(id);
  }
}
