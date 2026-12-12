import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';

@Injectable()
export class UserClientService {
  private readonly baseUrl = process.env.USER_SERVICE_URL ?? 'http://localhost:3001';

  // HTTP call ke User Service untuk memastikan user pembuat produk ada
  async ensureUserExists(userId: number): Promise<void> {
    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}/users/${userId}`, { signal: AbortSignal.timeout(3000) });
    } catch {
      throw new ServiceUnavailableException('User Service tidak dapat dihubungi');
    }
    if (res.status === 404) throw new BadRequestException(`User dengan ID ${userId} tidak valid`);
    if (!res.ok) throw new ServiceUnavailableException('User Service bermasalah');
  }
}
