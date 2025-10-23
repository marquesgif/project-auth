import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RolesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: { name: string; description?: string }) {
    return await this.prisma.role.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.role.findMany({ include: { permissions: true } });
  }
}
