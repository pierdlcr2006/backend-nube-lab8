import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, BadRequestException, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../roles/guards/roles.guard';
import { Roles } from '../roles/decorators/roles.decorator';
import { RolesService } from '../roles/roles.service';
import * as bcrypt from 'bcrypt';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly rolesService: RolesService,
  ) {}

  @Get()
  @Roles('Admin')
  findAll() {
    return this.usersService.findAll();
  }

  @Post()
  @Roles('Admin')
  async create(@Body() body: any, @Request() req) {
    const existing = await this.usersService.findByEmail(body.email);
    if (existing) throw new BadRequestException('El email ya está registrado');

    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(body.password || 'Temp123!', salt);

    const user = await this.usersService.create({
      email: body.email,
      passwordHash,
      fullName: body.fullName,
      storeId: body.storeId,
    });

    if (body.roleId) {
      await this.rolesService.assignRole(user.id, body.roleId, (req as any).user.userId);
    }
    
    const { passwordHash: _, ...result } = user;
    return result;
  }

  @Patch(':id')
  @Roles('Admin')
  async update(@Param('id') id: string, @Body() body: any, @Request() req) {
    const { roleId, ...updateData } = body;
    
    if (updateData.password) {
      const salt = await bcrypt.genSalt();
      updateData.passwordHash = await bcrypt.hash(updateData.password, salt);
      delete updateData.password;
    }

    if (roleId) {
      await this.rolesService.updateUserRole(+id, roleId, (req as any).user.userId);
    }

    return this.usersService.update(+id, updateData);
  }

  @Delete(':id')
  @Roles('Admin')
  async remove(@Param('id') id: string) {
    return this.usersService.remove(+id);
  }
}
