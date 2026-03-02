import { DataSource } from 'typeorm';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';

import { AdminSeeder } from './admin.seeder';
import { EmployersSeeder } from './employers.seeder';
import { EmployeesSeeder } from './employees.seeder';
import { DeclarationsSeeder } from './declarations.seeder';
import { Seeder } from './seeder.interface';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  console.log('Starting seed process...');

  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    console.log('Clearing existing data...');
    await queryRunner.manager.query(
      'TRUNCATE TABLE contribution_lines CASCADE',
    );
    await queryRunner.manager.query('TRUNCATE TABLE declarations CASCADE');
    await queryRunner.manager.query('TRUNCATE TABLE employees CASCADE');
    await queryRunner.manager.query('TRUNCATE TABLE users CASCADE');
    await queryRunner.manager.query('TRUNCATE TABLE employers CASCADE');

    const seeders: Seeder[] = [
      new AdminSeeder(),
      new EmployersSeeder(),
      new EmployeesSeeder(),
      new DeclarationsSeeder(),
    ];

    for (const seeder of seeders) {
      await seeder.run(queryRunner.manager);
    }

    await queryRunner.commitTransaction();
    console.log('Seed database completed successfully!');
  } catch (error) {
    console.error('Error during database seeding:', error);
    await queryRunner.rollbackTransaction();
  } finally {
    await queryRunner.release();
    await app.close();
  }
}

bootstrap().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
