import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesService } from './roles.service';
import { CreateRoleDTO } from './dto/create-role/create-role.dto';
import { User } from '../auth/decorators/user.decorator';

@Roles('ADMIN')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('roles')
export class RolesController {
  constructor(private rolesService: RolesService) {}
  @Post('')
  async create(@Body() createRoleDTO: CreateRoleDTO) {
    return await this.rolesService.create(createRoleDTO);
  }

  @Get('all')
  async findAll() {
    return await this.rolesService.findAll();
  }

  @Patch(':roleId/permissions')
  async assignPermissions(
    @Param('roleId') roleId: number,
    @Body('permissionsName') permissionsName: string[],
    @User('userId') userId: number,
  ) {
    const result = await this.rolesService.assignPermissions(
      +roleId,
      permissionsName,
    );
    return {
      message: `User with ID ${userId} assigned permissions to role successfully.`,
      data: result,
    };
  }
}
