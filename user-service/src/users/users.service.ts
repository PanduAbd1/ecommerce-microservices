import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { randomBytes } from 'node:crypto';
import { CreateUserDto, UserRole } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoginDto } from './dto/login.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { ResourceNotFoundException } from '../common/exceptions/resource-not-found.exception';
import { hashPassword, verifyPassword } from './password.util';

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  createdAt: Date;
}

@Injectable()
export class UsersService {
  private users: User[] = [
    {
      id: 1,
      name: 'Administrator',
      email: 'admin@example.com',
      password: hashPassword('admin12345'),
      role: UserRole.ADMIN,
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  findAll(): UserResponseDto[] {
    return this.users.map((user) => this.toResponse(user));
  }

  findOne(id: number): UserResponseDto {
    return this.toResponse(this.users[this.findIndex(id)]);
  }

  create(dto: CreateUserDto): UserResponseDto {
    this.ensureEmailUnique(dto.email);
    const user: User = {
      id: this.nextId++,
      name: dto.name,
      email: dto.email,
      password: hashPassword(dto.password),
      role: dto.role ?? UserRole.USER,
      createdAt: new Date(),
    };
    this.users.push(user);
    return this.toResponse(user);
  }

  update(id: number, dto: UpdateUserDto): UserResponseDto {
    const index = this.findIndex(id);
    if (dto.email) this.ensureEmailUnique(dto.email, id);
    this.users[index] = {
      ...this.users[index],
      ...dto,
      ...(dto.password && { password: hashPassword(dto.password) }),
    };
    return this.toResponse(this.users[index]);
  }

  remove(id: number): void {
    this.users.splice(this.findIndex(id), 1);
  }

  login(dto: LoginDto) {
    const user = this.users.find((u) => u.email === dto.email);
    if (!user || !verifyPassword(dto.password, user.password)) {
      throw new UnauthorizedException('Email atau password salah');
    }
    // Token simulasi (bukan JWT)
    return { token: randomBytes(24).toString('hex'), user: this.toResponse(user) };
  }

  private findIndex(id: number): number {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) throw new ResourceNotFoundException('User', id);
    return index;
  }

  private ensureEmailUnique(email: string, ignoreId?: number): void {
    if (this.users.some((u) => u.email === email && u.id !== ignoreId)) {
      throw new ConflictException('Email sudah terdaftar');
    }
  }

  private toResponse(user: User): UserResponseDto {
    return plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true });
  }
}
