import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PermissionsService {
  constructor(private prisma: PrismaService) {}

  async createPermission(data: { name: string; description?: string }) {
    return await this.prisma.permission.create({ data });
  }

  async allPermissions() {
    return await this.prisma.permission.findMany();
  }
}
