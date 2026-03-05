import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Declaration } from './declaration.entity';
import { Employee } from '../../employees/entities/employee.entity';

@Entity('contribution_lines')
@Index(['declarationId'])
@Index(['employeeId'])
export class ContributionLine {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'declaration_id' })
  declarationId: string;

  @ManyToOne(
    () => Declaration,
    (declaration) => declaration.contributionLines,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'declaration_id' })
  declaration: Declaration;

  @Column({ type: 'uuid', name: 'employee_id' })
  employeeId: string;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'gross_salary' })
  grossSalary: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'pension_amount' })
  pensionAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'medical_amount' })
  medicalAmount: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    name: 'maternity_amount',
  })
  maternityAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  total: number;
}
