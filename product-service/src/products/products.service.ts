import { Injectable, ConflictException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilterProductDto } from './dto/filter-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { ResourceNotFoundException } from '../common/exceptions/resource-not-found.exception';

export interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  stock: number;
  description?: string;
  category: string;
  createdAt: Date;
}

@Injectable()
export class ProductsService {
  private products: Product[] = [
    {
      id: 1,
      name: 'Laptop',
      slug: 'laptop',
      price: 15000000,
      stock: 10,
      description: 'Laptop gaming',
      category: 'electronics',
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  findAll({ category, minPrice }: FilterProductDto): ProductResponseDto[] {
    return this.products
      .filter((p) => !category || p.category === category)
      .filter((p) => minPrice === undefined || p.price >= minPrice)
      .map((p) => this.toResponse(p));
  }

  findOne(id: number): ProductResponseDto {
    return this.toResponse(this.products[this.findIndex(id)]);
  }

  create(dto: CreateProductDto): ProductResponseDto {
    this.ensureSlugUnique(dto.slug);
    const product: Product = {
      ...dto,
      id: this.nextId++,
      category: dto.category ?? 'general',
      createdAt: new Date(),
    };
    this.products.push(product);
    return this.toResponse(product);
  }

  update(id: number, dto: UpdateProductDto): ProductResponseDto {
    const index = this.findIndex(id);
    if (dto.slug) this.ensureSlugUnique(dto.slug, id);
    this.products[index] = { ...this.products[index], ...dto };
    return this.toResponse(this.products[index]);
  }

  remove(id: number): void {
    this.products.splice(this.findIndex(id), 1);
  }

  private findIndex(id: number): number {
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) throw new ResourceNotFoundException('Produk', id);
    return index;
  }

  private ensureSlugUnique(slug: string, ignoreId?: number): void {
    if (this.products.some((p) => p.slug === slug && p.id !== ignoreId)) {
      throw new ConflictException('Slug sudah digunakan');
    }
  }

  private toResponse(product: Product): ProductResponseDto {
    return plainToInstance(ProductResponseDto, product, { excludeExtraneousValues: true });
  }
}
