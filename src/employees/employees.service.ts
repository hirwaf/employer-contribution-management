import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './entities/employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { PageMetaDto } from '../common/dto/page-meta.dto';
import { PageDto } from '../common/dto/page.dto';
import { EmployersService } from '../employers/employers.service';
import { User, Role } from '../users/entities/user.entity';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
    private readonly employersService: EmployersService,
  ) {}

  private resolveEmployerId(
    employerIdParam: string | undefined,
    user: User,
  ): string {
    if (user.role === Role.EMPLOYER) {
      if (!user.employer) {
        throw new ForbiddenException('Employer profile not found');
      }
      return user.employer.id;
    }

    if (!employerIdParam) {
      throw new ForbiddenException('Admins must provide an employerId');
    }
    return employerIdParam;
  }

  async create(
    employerIdParam: string | undefined,
    createEmployeeDto: CreateEmployeeDto,
    user: User,
  ): Promise<Employee> {
    const employerId = this.resolveEmployerId(employerIdParam, user);
    await this.employersService.findOne(employerId);

    const existing = await this.employeeRepository.findOne({
      where: { nationalId: createEmployeeDto.nationalId },
    });
    if (existing) {
      throw new ConflictException(
        `Employee with National ID ${createEmployeeDto.nationalId} already exists.`,
      );
    }

    const employee = this.employeeRepository.create({
      ...createEmployeeDto,
      employerId,
    });
    return this.employeeRepository.save(employee);
  }

  async findAll(
    employerIdParam: string | undefined,
    paginationQuery: PaginationQueryDto,
    user: User,
  ): Promise<PageDto<Employee>> {
    const employerId = this.resolveEmployerId(employerIdParam, user);
    const { limit, page, skip } = paginationQuery;

    const [entities, itemCount] = await this.employeeRepository.findAndCount({
      where: { employerId },
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    const pageMetaDto = new PageMetaDto(page ?? 1, limit ?? 20, itemCount);
    return new PageDto(entities, pageMetaDto);
  }

  async findOne(
    employerIdParam: string | undefined,
    id: string,
    user: User,
  ): Promise<Employee> {
    const employerId = this.resolveEmployerId(employerIdParam, user);
    const employee = await this.employeeRepository.findOne({
      where: { id, employerId },
    });
    if (!employee) {
      throw new NotFoundException(
        `Employee with ID ${id} not found for this employer`,
      );
    }
    return employee;
  }

  async update(
    employerIdParam: string | undefined,
    id: string,
    updateEmployeeDto: UpdateEmployeeDto,
    user: User,
  ): Promise<Employee> {
    const employee = await this.findOne(employerIdParam, id, user);
    this.employeeRepository.merge(employee, updateEmployeeDto);
    return this.employeeRepository.save(employee);
  }

  async remove(
    employerIdParam: string | undefined,
    id: string,
    user: User,
  ): Promise<void> {
    const employee = await this.findOne(employerIdParam, id, user);
    await this.employeeRepository.remove(employee);
  }
}
