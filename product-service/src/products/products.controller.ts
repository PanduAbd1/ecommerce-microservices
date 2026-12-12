import {
  Controller, Get, Post, Put, Delete, Param, Body, Query, Headers,
  HttpCode, HttpStatus, UseInterceptors, UseGuards, ParseIntPipe, BadRequestException,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { UserClientService } from './user-client.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilterProductDto } from './dto/filter-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { TransformInterceptor } from '../common/interceptors/transform.interceptor';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('products')
@UseGuards(RolesGuard)
@UseInterceptors(TransformInterceptor)
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly userClient: UserClientService,
  ) {}

  @Get()
  findAll(@Query() filter: FilterProductDto): ProductResponseDto[] {
    return this.productsService.findAll(filter);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): ProductResponseDto {
    return this.productsService.findOne(id);
  }

  @Post()
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateProductDto,
    @Headers('x-user-id') userId: string,
  ): Promise<ProductResponseDto> {
    const id = Number(userId);
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException('Header x-user-id wajib diisi angka');
    }
    await this.userClient.ensureUserExists(id);
    return this.productsService.create(dto);
  }

  @Put(':id')
  @Roles('admin')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProductDto): ProductResponseDto {
    return this.productsService.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.productsService.remove(id);
  }
}
