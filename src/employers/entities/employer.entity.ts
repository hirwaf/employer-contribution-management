import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum EmployerStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
}

@Entity('employers')
export class Employer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, (user: User) => user.employer)
  user: User;

  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @Column({ unique: true })
  tin: string;

  @Column()
  sector: string;

  @Column({ type: 'date' })
  registrationDate: Date;

  @Column({
    type: 'enum',
    enum: EmployerStatus,
    default: EmployerStatus.ACTIVE,
  })
  status: EmployerStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
