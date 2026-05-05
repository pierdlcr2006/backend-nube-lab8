import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Role } from './role.entity';
import { User } from '../../users/entities/user.entity';

@Entity('usuario_roles')
export class UserRole {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'usuario_id' })
  userId: number;

  @Column({ name: 'rol_id' })
  roleId: number;

  @Column({ name: 'asignado_por', nullable: true })
  assignedBy: number;

  @CreateDateColumn({ name: 'fecha_asignacion' })
  assignedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'usuario_id' })
  user: User;

  @ManyToOne(() => Role)
  @JoinColumn({ name: 'rol_id' })
  role: Role;
}
