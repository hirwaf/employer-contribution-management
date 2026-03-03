import {
  Injectable,
  ConflictException,
  NotFoundException,
  forwardRef,
  Inject,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Employer } from './entities/employer.entity';
import { CreateEmployerDto } from './dto/create-employer.dto';
import { UpdateEmployerDto } from './dto/update-employer.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { PageMetaDto } from '../common/dto/page-meta.dto';
import { PageDto } from '../common/dto/page.dto';
import { UsersService } from '../users/users.service';
import { Role } from '../users/entities/user.entity';

@Injectable()
export class EmployersService {
  constructor(
    @InjectRepository(Employer)
    private readonly employerRepository: Repository<Employer>,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService,
  ) {}

  async create(
    createEmployerDto: CreateEmployerDto,
    omitUserCreation = false,
  ): Promise<Employer> {
    const existing = await this.employerRepository.findOne({
      where: [
        { tin: createEmployerDto.tin },
        { email: createEmployerDto.email },
      ],
    });
    if (existing) {
      throw new ConflictException(
        `Employer with TIN ${createEmployerDto.tin} or Email ${createEmployerDto.email} already exists.`,
      );
    }

    const employer = this.employerRepository.create(createEmployerDto);
    const savedEmployer = await this.employerRepository.save(employer);

    if (!omitUserCreation) {
      try {
        const defaultPassword = 'password123';
        const passwordHash = await bcrypt.hash(defaultPassword, 12);
        await this.usersService.create({
          email: createEmployerDto.email,
          passwordHash,
          role: Role.EMPLOYER,
          employer: savedEmployer,
        });
      } catch (error) {
        await this.remove(savedEmployer.id);
        throw error;
      }
    }

    return savedEmployer;
  }

  async findAll(
    paginationQuery: PaginationQueryDto,
  ): Promise<PageDto<Employer>> {
    const { limit, page, skip } = paginationQuery;

    const [entities, itemCount] = await this.employerRepository.findAndCount({
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    const pageMetaDto = new PageMetaDto(page ?? 1, limit ?? 20, itemCount);
    return new PageDto(entities, pageMetaDto);
  }

  async findOne(id: string): Promise<Employer> {
    const employer = await this.employerRepository.findOne({ where: { id } });
    if (!employer) {
      throw new NotFoundException(`Employer with ID ${id} not found`);
    }
    return employer;
  }

  async update(
    id: string,
    updateEmployerDto: UpdateEmployerDto,
  ): Promise<Employer> {
    const employer = await this.findOne(id);
    this.employerRepository.merge(employer, updateEmployerDto);
    return this.employerRepository.save(employer);
  }

  async remove(id: string): Promise<void> {
    const employer = await this.findOne(id);
    await this.employerRepository.remove(employer);
  }
}
