/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { UserType } from '../utils/types';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(data: UserType) {
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(data.password, salt);

    const result = await this.prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
      },
      omit: { password: true },
    });

    return { result };
  }

  async findAll() {
    return await this.prisma.user.findMany({
      select: { id: true, name: true, roles: { select: { name: true } } },
    });
  }

  async findOneByEmail(email: string) {
    return await this.prisma.user.findFirst({
      where: { email },
      include: { roles: true },
    });
  }

  async findOneById(userId: number) {
    return await this.prisma.user.findUnique({
      where: { id: userId },
      omit: { password: true },
      include: { roles: { select: { name: true } } },
    });
  }

  async updateVerificationStatus(email: string, isVerified: boolean) {
    return await this.prisma.user.update({
      where: { email },
      data: {
        isVerified,
      },
    });
  }

  async updatePassword(email: string, password: string) {
    return await this.prisma.user.update({
      where: { email },
      data: {
        password,
      },
    });
  }

  async assignRolesToUser(userId: number, rolesNames: string[]) {
    // 1. Encontra todos os IDs das roles com base nos nomes
    const rolesToConnect = await this.prisma.role.findMany({
      where: { name: { in: rolesNames } },
      select: { id: true },
    });

    // 2. Transforma em formato { id: X } para a operação connect
    const connectData = rolesToConnect.map((roles) => ({ id: roles.id }));

    // 3. Executa a atualização: remove os antigos e adiciona os novos
    return await this.prisma.user.update({
      where: { id: userId },
      data: {
        roles: {
          //Desconectando todas as roles antigas
          set: [],
          //conectando as novas roles
          connect: connectData,
        },
      },
      omit: { password: true, isVerified: true, email: true },
      include: { roles: { select: { name: true } } },
    });
  }
}
