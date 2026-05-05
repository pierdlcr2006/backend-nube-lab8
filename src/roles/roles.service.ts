import { Injectable, BadRequestException, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { UserRole } from './entities/user-role.entity';

@Injectable()
export class RolesService implements OnModuleInit {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(UserRole)
    private userRoleRepository: Repository<UserRole>,
  ) {}

  async onModuleInit() {
    await this.seedRoles();
  }

  private async seedRoles() {
    const defaultRoles = [
      { nombre: 'Admin', descripcion: 'Administrador del Sistema - Acceso total' },
      { nombre: 'Gerente', descripcion: 'Gerente de Tienda - Gestión de productos y reportes locales' },
      { nombre: 'Empleado', descripcion: 'Empleado de Ventas - Consulta y actualización de stock' },
      { nombre: 'Auditor', descripcion: 'Auditor - Solo lectura de todos los datos' },
    ];

    for (const roleData of defaultRoles) {
      const exists = await this.roleRepository.findOne({ where: { nombre: roleData.nombre } });
      if (!exists) {
        await this.roleRepository.save(this.roleRepository.create(roleData));
        console.log(`[RolesService] Rol creado: ${roleData.nombre}`);
      }
    }
  }

  async createRole(nombre: string, descripcion?: string) {
    const existing = await this.roleRepository.findOne({ where: { nombre } });
    if (existing) throw new BadRequestException('El rol ya existe');

    const role = this.roleRepository.create({ nombre, descripcion });
    return this.roleRepository.save(role);
  }

  async findAllRoles() {
    return this.roleRepository.find();
  }

  async updateRole(id: number, descripcion: string) {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) throw new NotFoundException('Rol no encontrado');
    
    role.descripcion = descripcion;
    return this.roleRepository.save(role);
  }

  async deleteRole(id: number) {
    const assignedUsers = await this.userRoleRepository.count({ where: { roleId: id } });
    if (assignedUsers > 0) {
      throw new BadRequestException('No se puede eliminar un rol con usuarios asignados');
    }
    return this.roleRepository.delete(id);
  }

  async assignRole(userId: number, roleId: number, assignedBy: number) {
    const existing = await this.userRoleRepository.findOne({ where: { userId, roleId } });
    if (existing) throw new BadRequestException('El usuario ya tiene este rol');

    const userRole = this.userRoleRepository.create({ userId, roleId, assignedBy });
    return this.userRoleRepository.save(userRole);
  }

  async getUserRoles(userId: number) {
    const userRoles = await this.userRoleRepository.find({
      where: { userId },
      relations: ['role'],
    });
    return userRoles.map(ur => ur.role.nombre);
  }

  async updateUserRole(userId: number, roleId: number, assignedBy: number) {
    // Eliminar roles actuales (simplificación para este dashboard de un solo rol por usuario)
    await this.userRoleRepository.delete({ userId });
    // Asignar el nuevo rol
    return this.assignRole(userId, roleId, assignedBy);
  }
}
