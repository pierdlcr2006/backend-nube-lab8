import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToMany, JoinTable } from 'typeorm';
import { Store } from '../../stores/entities/store.entity';

@Entity('productos')
export class Product {
  @ManyToMany(() => Store)
  @JoinTable({ name: 'producto_tiendas' })
  stores: Store[];
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precio: number;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @Column()
  categoria: string;

  // Se mantiene tiendaId como opcional por compatibilidad o se elimina. 
  // Lo quitaremos para usar solo la relación ManyToMany.
  @Column({ name: 'tienda_id', nullable: true })
  tiendaId: number;

  @Column({ name: 'es_premium', default: false })
  esPremium: boolean;

  @Column({ name: 'creado_por', nullable: true })
  creadoPor: number;

  @CreateDateColumn({ name: 'fecha_creacion' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'fecha_actualizacion' })
  updatedAt: Date;
}
