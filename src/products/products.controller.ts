import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../roles/guards/roles.guard';
import { AbacGuard } from '../auth/guards/abac.guard';
import { Action, RequiredAction } from '../auth/decorators/action.decorator';
import { Product } from './entities/product.entity';

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard, AbacGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @RequiredAction(Action.Create)
  create(@Body() body: Partial<Product>, @Request() req) {
    return this.productsService.create(body, req.user.userId);
  }

  @Get()
  @RequiredAction(Action.Read)
  findAll(@Request() req) {
    // El filtrado principal (ABAC lectura) se hace aquí enviando roles y storeId
    return this.productsService.findAll(req.user.roles, req.user.storeId);
  }

  @Get(':id')
  @RequiredAction(Action.Read)
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(+id);
  }

  @Patch(':id')
  @RequiredAction(Action.Update)
  update(@Param('id') id: string, @Body() updateData: Partial<Product>) {
    return this.productsService.update(+id, updateData);
  }

  @Delete(':id')
  @RequiredAction(Action.Delete)
  remove(@Param('id') id: string) {
    return this.productsService.remove(+id);
  }
}
