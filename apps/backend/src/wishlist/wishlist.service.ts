import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  PRODUCT_REPOSITORY,
  type Product,
  type ProductRepository,
} from '../products/product.repository';
import {
  WISHLIST_REPOSITORY,
  type WishlistRepository,
} from './wishlist.repository';

@Injectable()
export class WishlistService {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
    @Inject(WISHLIST_REPOSITORY)
    private readonly wishlistRepository: WishlistRepository,
  ) {}

  list(): Product[] {
    return this.wishlistRepository.listIds().flatMap((productId) => {
      const product = this.productRepository.findById(productId);
      return product ? [product] : [];
    });
  }

  add(productId: unknown): Product {
    const id = parseProductId(productId);
    const product = this.requireProduct(id);
    const added = this.wishlistRepository.add(id);

    if (!added) {
      throw new ConflictException(`Product ${id} is already in the wishlist`);
    }

    return product;
  }

  remove(productId: number): void {
    this.requireProduct(productId);
    const removed = this.wishlistRepository.remove(productId);

    if (!removed) {
      throw new NotFoundException(
        `Product ${productId} is not in the wishlist`,
      );
    }
  }

  private requireProduct(productId: number): Product {
    const product = this.productRepository.findById(productId);

    if (!product) {
      throw new NotFoundException(`Product ${productId} was not found`);
    }

    return product;
  }
}

function parseProductId(value: unknown): number {
  if (typeof value === 'number' && Number.isInteger(value) && value > 0) {
    return value;
  }

  throw new BadRequestException('productId must be a positive integer');
}
