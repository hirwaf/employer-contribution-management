import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Employer } from '../../employers/entities/employer.entity';

@Entity('employees')
@Index(['employerId'])
@Index(['createdAt'])
export class Employee {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'national_id', unique: true })
  nationalId: string;

  @Column()
  name: string;

  @Column({ type: 'date', name: 'date_of_birth' })
  dateOfBirth: Date;

  @Column({ type: 'date', name: 'hire_date' })
  hireDate: Date;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'gross_salary' })
  grossSalary: number;

  @Column({ type: 'uuid', name: 'employer_id' })
  employerId: string;

  @ManyToOne(() => Employer)
  @JoinColumn({ name: 'employer_id' })
  employer: Employer;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
