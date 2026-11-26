import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import type { Product } from '../products/product.repository';
import { WishlistService } from './wishlist.service';

@Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  list(): Product[] {
    return this.wishlistService.list();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  add(@Body() body: { productId?: unknown } | undefined): Product {
    return this.wishlistService.add(body?.productId);
  }

  @Delete(':productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('productId', ParseIntPipe) productId: number): void {
    this.wishlistService.remove(productId);
  }
}
