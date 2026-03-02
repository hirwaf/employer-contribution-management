import { EntityManager } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { Seeder } from './seeder.interface';
import {
  Employer,
  EmployerStatus,
} from '../../employers/entities/employer.entity';
import { User, Role } from '../../users/entities/user.entity';

export class EmployersSeeder implements Seeder {
  async run(manager: EntityManager): Promise<void> {
    console.log('Seeding Employers...');
    const employerData = [
      {
        id: uuidv4(),
        name: 'Tech Innovations Rwanda',
        email: 'hr@techinnovations.rw',
        tin: '100000001',
        sector: 'Technology',
        registrationDate: new Date('2020-01-15'),
        status: EmployerStatus.ACTIVE,
      },
      {
        id: uuidv4(),
        name: 'Kigali Logistics Ltd',
        email: 'hr@kigalilogistics.rw',
        tin: '100000002',
        sector: 'Logistics',
        registrationDate: new Date('2018-06-20'),
        status: EmployerStatus.SUSPENDED,
      },
    ];

    const employers = manager.create(Employer, employerData);
    await manager.save(employers);

    const defaultPasswordHash = await bcrypt.hash('employer123', 12);

    const users = employers.map((emp) => {
      return manager.create(User, {
        id: uuidv4(),
        email: emp.email,
        passwordHash: defaultPasswordHash,
        role: Role.EMPLOYER,
        employer: emp,
      });
    });

    await manager.save(users);
  }
}
