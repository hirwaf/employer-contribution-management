import { EntityManager } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Seeder } from './seeder.interface';
import { Employer } from '../../employers/entities/employer.entity';
import { Employee } from '../../employees/entities/employee.entity';

export class EmployeesSeeder implements Seeder {
  async run(manager: EntityManager): Promise<void> {
    console.log('Seeding Employees...');
    const employers = await manager.find(Employer);
    if (employers.length === 0) {
      console.log('No employers found, skipping employee seed.');
      return;
    }

    const employees: Employee[] = [];
    let nationalIdCounter = 1199080000000000;

    for (const emp of employers) {
      for (let i = 1; i <= 5; i++) {
        employees.push(
          manager.create(Employee, {
            id: uuidv4(),
            nationalId: (nationalIdCounter++).toString(),
            name: `Employee ${i} of ${emp.name}`,
            dateOfBirth: new Date(`199${i}-01-01`),
            hireDate: new Date(`202${i}-01-01`),
            grossSalary: 500000 + i * 50000,
            employerId: emp.id,
          }),
        );
      }
    }

    await manager.save(Employee, employees);
  }
}
