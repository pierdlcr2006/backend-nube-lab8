import { Injectable, CanActivate, ExecutionContext, ForbiddenException, BadRequestException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Action, ACTION_KEY } from '../decorators/action.decorator';
import { AuditService } from '../../audit/audit.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../../products/entities/product.entity';

@Injectable()
export class AbacGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private auditService: AuditService,
    @InjectRepository(Product)
    private productRepository: Repository<Product>
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const action = this.reflector.getAllAndOverride<Action>(ACTION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!action) return true; // Si no hay decorador, pasa

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    if (!user || !user.roles) {
      throw new ForbiddenException('Usuario no autenticado o sin roles');
    }

    const { body, params } = request;
    
    // Obtener producto si hay ID (Update, Delete, Read one)
    let product: Product | null = null;
    if (params.id) {
      product = await this.productRepository.findOne({ 
        where: { id: +params.id },
        relations: ['stores']
      });
      if (!product) throw new BadRequestException('Producto no encontrado');
    }

    const isOwnerStore = (targetStoreId: number) => {
      if (product) {
        return product.stores.some(s => s.id === user.storeId);
      }
      return user.storeId === targetStoreId;
    };

    const isAdmin = user.roles.includes('Admin');
    const isGerente = user.roles.includes('Gerente');
    const isEmpleado = user.roles.includes('Empleado');
    const isAuditor = user.roles.includes('Auditor');

    let allowed = false;

    switch (action) {
      case Action.Create:
        if (isAdmin) allowed = true;
        else if (isGerente && isOwnerStore(body.tiendaId)) allowed = true;
        else if (isEmpleado && isOwnerStore(body.tiendaId) && body.esPremium === false) allowed = true;
        break;

      case Action.Update:
        if (isAdmin) allowed = true;
        else if (isGerente && product && isOwnerStore(product.tiendaId)) {
          if (body.categoria && body.categoria !== product.categoria) {
             throw new ForbiddenException('Gerente no puede modificar la categoría');
          }
          allowed = true;
        }
        else if (isEmpleado && product && isOwnerStore(product.tiendaId)) {
           // Empleado solo puede modificar stock
           const keys = Object.keys(body);
           if (keys.length !== 1 || keys[0] !== 'stock') {
              throw new ForbiddenException('Empleado solo puede modificar el stock');
           }
           allowed = true;
        }
        break;

      case Action.Delete:
        if (isAdmin) allowed = true;
        else if (isGerente && product && isOwnerStore(product.tiendaId) && !product.esPremium) allowed = true;
        break;

      case Action.Read:
        if (isAdmin || isAuditor) allowed = true;
        else if ((isGerente || isEmpleado) && product) {
          if (isOwnerStore(product.tiendaId)) allowed = true;
        } else if ((isGerente || isEmpleado) && !product) {
          // Lista general, se debe filtrar en el servicio. El guard permite pasar.
          allowed = true;
        }
        break;
    }

    if (!allowed) {
      this.auditService.log(user.userId, action, 'Producto', params.id, false, 'ABAC Denied');
      throw new ForbiddenException('No tienes permisos suficientes para esta acción sobre este recurso');
    }

    this.auditService.log(user.userId, action, 'Producto', params.id, true, 'ABAC Granted');
    return true;
  }
}
