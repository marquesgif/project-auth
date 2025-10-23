import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesService } from './roles.service';
import { CreateRoleDTO } from './dto/create-role/create-role.dto';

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
}
