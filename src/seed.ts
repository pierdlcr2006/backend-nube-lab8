import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { RolesService } from './roles/roles.service';
import { UsersService } from './users/users.service';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
  console.log('Iniciando Seeder...');
  const app = await NestFactory.createApplicationContext(AppModule);

  const rolesService = app.get(RolesService);
  const usersService = app.get(UsersService);

  // 1. Crear Rol Admin
  let adminRole;
  try {
    const roles = await rolesService.findAllRoles();
    adminRole = roles.find((r) => r.nombre === 'Admin');

    if (!adminRole) {
      console.log('Creando rol Admin...');
      adminRole = await rolesService.createRole('Admin', 'Administrador del sistema');
    } else {
      console.log('El rol Admin ya existe.');
    }
  } catch (error) {
    console.error('Error al manejar el rol Admin:', error.message);
  }

  // 2. Crear Usuario Admin
  let adminUser;
  try {
    adminUser = await usersService.findByEmail('admin@techstore.com');
    if (!adminUser) {
      console.log('Creando usuario Admin...');
      const salt = await bcrypt.genSalt();
      const passwordHash = await bcrypt.hash('Admin123!', salt); // Contraseña segura inicial

      adminUser = await usersService.create({
        email: 'admin@techstore.com',
        passwordHash,
        fullName: 'Super Administrador',
      });
      console.log('Usuario Admin creado exitosamente.');
    } else {
      console.log('El usuario Admin ya existe.');
    }
  } catch (error) {
    console.error('Error al crear usuario Admin:', error.message);
  }

  // 3. Asignar Rol al Usuario
  try {
    if (adminUser && adminRole) {
      const userRoles = await rolesService.getUserRoles(adminUser.id);
      if (!userRoles.includes('Admin')) {
        console.log('Asignando rol Admin al usuario...');
        // asignado_por lo dejamos en null o con el mismo id del admin (simulando que el sistema lo hizo)
        await rolesService.assignRole(adminUser.id, adminRole.id, adminUser.id);
        console.log('Rol asignado exitosamente.');
      } else {
        console.log('El usuario ya tiene el rol Admin asignado.');
      }
    }
  } catch (error) {
    console.error('Error al asignar rol:', error.message);
  }

  await app.close();
  console.log('Seeder finalizado.');
}

bootstrap();
