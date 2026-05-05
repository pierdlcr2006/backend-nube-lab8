import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { UserRole } from '../../roles/entities/user-role.entity';

@Entity('usuarios')
export class User {
  @OneToMany(() => UserRole, (userRole) => userRole.user)
  userRoles: UserRole[];
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column({ name: 'nombre_completo' })
  fullName: string;

  @Column({ name: 'tienda_id', nullable: true })
  storeId: number;

  @Column({ name: 'mfa_habilitado', default: false })
  mfaEnabled: boolean;

  @Column({ name: 'mfa_secret', nullable: true })
  mfaSecret: string;

  @Column({ name: 'intentos_fallidos', default: 0 })
  failedAttempts: number;

  @Column({ name: 'bloqueado_hasta', nullable: true, type: 'timestamp' })
  lockedUntil: Date | null;

  @Column({ default: true })
  activo: boolean;

  @CreateDateColumn({ name: 'fecha_creacion' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'fecha_actualizacion' })
  updatedAt: Date;
}
