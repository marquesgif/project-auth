import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PermissionsService } from './permissions.service';
import { CreatePermissionDTO } from './dto/create/create.dto';

@Roles('ADMIN')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('permissions')
export class PermissionsController {
  constructor(private permissionsService: PermissionsService) {}

  @Post('')
  async create(@Body() createPermissionsDTO: CreatePermissionDTO) {
    const permission =
      await this.permissionsService.createPermission(createPermissionsDTO);
    return { message: 'Permissão criada com sucesso', permission };
  }

  @Get('all')
  async findAll() {
    return await this.permissionsService.allPermissions();
  }
}
