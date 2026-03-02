import { EntityManager } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Seeder } from './seeder.interface';
import { Employer } from '../../employers/entities/employer.entity';
import { Employee } from '../../employees/entities/employee.entity';
import {
  Declaration,
  DeclarationStatus,
} from '../../declarations/entities/declaration.entity';
import { ContributionLine } from '../../declarations/entities/contribution-line.entity';

export class DeclarationsSeeder implements Seeder {
  async run(manager: EntityManager): Promise<void> {
    console.log('Seeding Declarations...');

    const employer1 = await manager.findOne(Employer, {
      where: { tin: '100000001' },
    });
    if (!employer1) {
      console.log(
        'Employer Tech Innovations Rwanda not found, skipping declarations...',
      );
      return;
    }

    const employer1Employees = await manager.find(Employee, {
      where: { employerId: employer1.id },
    });

    if (employer1Employees.length === 0) {
      console.log('No employees for Employer 1, skipping...');
      return;
    }

    const createLinesForDeclaration = (declarationId: string) => {
      return employer1Employees.map((e) => {
        const gross = Number(e.grossSalary);
        return manager.create(ContributionLine, {
          id: uuidv4(),
          declarationId,
          employeeId: e.id,
          grossSalary: gross,
          pensionAmount: gross * 0.06,
          medicalAmount: gross * 0.075,
          maternityAmount: gross * 0.003,
          total: gross * 0.138,
        });
      });
    };

    const declarations = [];
    const lines: ContributionLine[] = [];

    const draftDeclId = uuidv4();
    declarations.push(
      manager.create(Declaration, {
        id: draftDeclId,
        employerId: employer1.id,
        period: '2023-10',
        status: DeclarationStatus.DRAFT,
        paymentNumber: uuidv4(),
      }),
    );
    lines.push(...createLinesForDeclaration(draftDeclId));

    const submittedDeclId = uuidv4();
    declarations.push(
      manager.create(Declaration, {
        id: submittedDeclId,
        employerId: employer1.id,
        period: '2023-11',
        status: DeclarationStatus.SUBMITTED,
        paymentNumber: uuidv4(),
        submittedAt: new Date(),
      }),
    );
    lines.push(...createLinesForDeclaration(submittedDeclId));

    const validatedDeclId = uuidv4();
    declarations.push(
      manager.create(Declaration, {
        id: validatedDeclId,
        employerId: employer1.id,
        period: '2023-12',
        status: DeclarationStatus.VALIDATED,
        paymentNumber: uuidv4(),
        submittedAt: new Date(new Date().getTime() - 86400000),
      }),
    );
    lines.push(...createLinesForDeclaration(validatedDeclId));

    await manager.save(Declaration, declarations);
    await manager.save(ContributionLine, lines);
  }
}
