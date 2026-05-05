import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  nombre: string; // Admin, Gerente, Empleado, Auditor

  @Column({ nullable: true })
  descripcion: string;

  @CreateDateColumn({ name: 'fecha_creacion' })
  createdAt: Date;
}
