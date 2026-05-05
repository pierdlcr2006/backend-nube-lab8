import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) { }

  async create(productData: any, userId: number) {
    const { storeIds, ...data } = productData;
    const product = this.productRepository.create({
      ...data,
      creadoPor: userId,
    }) as unknown as Product;

    if (storeIds && storeIds.length > 0) {
      product.stores = storeIds.map((id: number) => ({ id }));
    }

    return this.productRepository.save(product);
  }

  async findAll(userRoles: string[], userStoreId: number) {
    const query = this.productRepository.createQueryBuilder('product')
      .leftJoinAndSelect('product.stores', 'store');

    if (userRoles.includes('Admin') || userRoles.includes('Auditor')) {
      return query.getMany();
    }

    // Gerente o Empleado solo ven si su tienda está en la lista del producto
    return query
      .innerJoin('product.stores', 'filterStore', 'filterStore.id = :storeId', { storeId: userStoreId })
      .getMany();
  }

  async findOne(id: number) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['stores']
    });
    if (!product) throw new NotFoundException('Producto no encontrado');
    return product;
  }

  async update(id: number, updateData: any) {
    const { storeIds, ...data } = updateData;
    const product = await this.findOne(id);

    Object.assign(product, data);

    if (storeIds) {
      product.stores = storeIds.map((id: number) => ({ id }));
    }

    return this.productRepository.save(product);
  }

  async remove(id: number) {
    return this.productRepository.delete(id);
  }
}
