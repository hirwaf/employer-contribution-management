import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  BeforeInsert,
  Index,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Employer } from '../../employers/entities/employer.entity';
import { ContributionLine } from './contribution-line.entity';

export enum DeclarationStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  VALIDATED = 'validated',
  REJECTED = 'rejected',
}

@Entity('declarations')
@Index(['employerId'])
@Index(['period', 'status'])
@Index(['createdAt'])
export class Declaration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'employer_id' })
  employerId: string;

  @ManyToOne(() => Employer)
  @JoinColumn({ name: 'employer_id' })
  employer: Employer;

  @Column({ length: 7 })
  period: string;

  @Column({
    type: 'enum',
    enum: DeclarationStatus,
    default: DeclarationStatus.DRAFT,
  })
  status: DeclarationStatus;

  @Column({ type: 'uuid', name: 'payment_number', unique: true })
  paymentNumber: string;

  @Column({ type: 'timestamp', nullable: true, name: 'submitted_at' })
  submittedAt: Date | null;

  @OneToMany(() => ContributionLine, (line) => line.declaration, {
    cascade: true,
  })
  contributionLines: ContributionLine[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @BeforeInsert()
  generatePaymentNumber() {
    if (!this.paymentNumber) {
      this.paymentNumber = uuidv4();
    }
  }
}
