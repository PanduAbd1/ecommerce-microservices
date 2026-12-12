import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { UserClientService } from './user-client.service';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, UserClientService],
})
export class ProductsModule {}
