import { Controller, Get, Query } from '@nestjs/common';
import type { Product } from './product.repository';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll(
    @Query('type') type?: string | string[],
    @Query('search') search?: string | string[],
  ): Product[] {
    return this.productsService.findAll({
      type: firstQueryValue(type),
      search: firstQueryValue(search),
    });
  }
}

function firstQueryValue(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
