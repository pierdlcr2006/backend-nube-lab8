import { Controller, Post, Get, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { RolesService } from './roles.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';

@Controller('roles')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @Roles('Admin')
  createRole(@Body() body: { nombre: string; descripcion?: string }) {
    return this.rolesService.createRole(body.nombre, body.descripcion);
  }

  @Get()
  findAllRoles() {
    // Todos los autenticados pueden ver los roles
    return this.rolesService.findAllRoles();
  }

  @Put(':id')
  @Roles('Admin')
  updateRole(@Param('id') id: string, @Body() body: { descripcion: string }) {
    return this.rolesService.updateRole(+id, body.descripcion);
  }

  @Delete(':id')
  @Roles('Admin')
  deleteRole(@Param('id') id: string) {
    return this.rolesService.deleteRole(+id);
  }

  @Post('assign')
  @Roles('Admin')
  assignRole(@Body() body: { userId: number; roleId: number }, @Request() req) {
    return this.rolesService.assignRole(body.userId, body.roleId, req.user.userId);
  }
}
