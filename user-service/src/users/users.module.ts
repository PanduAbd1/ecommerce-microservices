import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { AuthController } from './auth.controller';
import { UsersService } from './users.service';

@Module({
  controllers: [UsersController, AuthController],
  providers: [UsersService],
})
export class UsersModule {}
