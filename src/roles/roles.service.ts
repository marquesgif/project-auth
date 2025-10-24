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

  async assignPermissions(roleId: number, permissionsName: string[]) {
    const permissionsToConnect = await this.prisma.permission.findMany({
      where: { name: { in: permissionsName } },
      select: { id: true },
    });

    const connectData = permissionsToConnect.map((permission) => ({
      id: permission.id,
    }));

    return await this.prisma.role.update({
      where: { id: roleId },
      data: {
        permissions: {
          set: [],
          connect: connectData,
        },
      },
      select: { id: true, name: true, permissions: { select: { name: true } } },
    });
  }
}
