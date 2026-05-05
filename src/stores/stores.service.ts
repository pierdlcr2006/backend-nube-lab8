import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from './entities/store.entity';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
  ) {}

  async create(createStoreDto: Partial<Store>) {
    const store = this.storesRepository.create(createStoreDto);
    return this.storesRepository.save(store);
  }

  async findAll() {
    return this.storesRepository.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const store = await this.storesRepository.findOne({ where: { id } });
    if (!store) throw new NotFoundException('Tienda no encontrada');
    return store;
  }

  async update(id: number, updateStoreDto: Partial<Store>) {
    const store = await this.findOne(id);
    Object.assign(store, updateStoreDto);
    return this.storesRepository.save(store);
  }

  async remove(id: number) {
    const store = await this.findOne(id);
    try {
      await this.storesRepository.remove(store);
    } catch (e) {
      throw new BadRequestException('No se puede eliminar la tienda (asegúrate de que no tenga productos o usuarios asociados)');
    }
  }
}
