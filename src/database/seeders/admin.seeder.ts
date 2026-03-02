import { EntityManager } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { Seeder } from './seeder.interface';
import { User, Role } from '../../users/entities/user.entity';

export class AdminSeeder implements Seeder {
  async run(manager: EntityManager): Promise<void> {
    console.log('Seeding Admin User...');
    const adminPasswordHash = await bcrypt.hash('admin123', 12);
    const adminUser = manager.create(User, {
      id: uuidv4(),
      email: 'admin@example.com',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    });
    await manager.save(adminUser);
  }
}
