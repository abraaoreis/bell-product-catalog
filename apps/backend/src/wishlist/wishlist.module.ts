import { Module } from '@nestjs/common';
import { ProductsModule } from '../products/products.module';
import { InMemoryWishlistRepository } from './in-memory-wishlist.repository';
import { WISHLIST_REPOSITORY } from './wishlist.repository';
import { WishlistController } from './wishlist.controller';
import { WishlistService } from './wishlist.service';

@Module({
  imports: [ProductsModule],
  controllers: [WishlistController],
  providers: [
    WishlistService,
    {
      provide: WISHLIST_REPOSITORY,
      useClass: InMemoryWishlistRepository,
    },
  ],
})
export class WishlistModule {}
