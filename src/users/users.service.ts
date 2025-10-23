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

  async findOneByEmail(email: string) {
    return await this.prisma.user.findUnique({
      where: { email },
      include: { roles: true },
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
}
