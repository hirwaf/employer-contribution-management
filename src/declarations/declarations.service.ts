import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Declaration, DeclarationStatus } from './entities/declaration.entity';
import { ContributionLine } from './entities/contribution-line.entity';
import { CreateDeclarationDto } from './dto/create-declaration.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { PageMetaDto } from '../common/dto/page-meta.dto';
import { PageDto } from '../common/dto/page.dto';
import { EmployersService } from '../employers/employers.service';
import { EmployeesService } from '../employees/employees.service';
import { User, Role } from '../users/entities/user.entity';

@Injectable()
export class DeclarationsService {
  constructor(
    @InjectRepository(Declaration)
    private readonly declarationRepository: Repository<Declaration>,
    @InjectRepository(ContributionLine)
    private readonly contributionLineRepository: Repository<ContributionLine>,
    private readonly employersService: EmployersService,
    private readonly employeesService: EmployeesService,
    private readonly dataSource: DataSource,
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

  async createDraft(
    employerIdParam: string | undefined,
    createDeclarationDto: CreateDeclarationDto,
    user: User,
  ): Promise<Declaration> {
    const employerId = this.resolveEmployerId(employerIdParam, user);
    await this.employersService.findOne(employerId);

    const existing = await this.declarationRepository.findOne({
      where: { employerId, period: createDeclarationDto.period },
    });
    if (existing) {
      throw new ConflictException(
        `Declaration for period ${createDeclarationDto.period} already exists.`,
      );
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let declaration = this.declarationRepository.create({
        employerId,
        period: createDeclarationDto.period,
        status: DeclarationStatus.DRAFT,
      });
      declaration = await queryRunner.manager.save(declaration);

      const employeesPage = await this.employeesService.findAll(
        employerId,
        { limit: 10000, page: 1, skip: 0 } as PaginationQueryDto,
        user,
      );

      const lines: ContributionLine[] = employeesPage.data.map((emp) => {
        const gross = Number(emp.grossSalary);
        const pensionAmount = gross * 0.06;
        const medicalAmount = gross * 0.075;
        const maternityAmount = gross * 0.003;
        const total = pensionAmount + medicalAmount + maternityAmount;

        return this.contributionLineRepository.create({
          declarationId: declaration.id,
          employeeId: emp.id,
          grossSalary: gross,
          pensionAmount,
          medicalAmount,
          maternityAmount,
          total,
        });
      });

      if (lines.length > 0) {
        await queryRunner.manager.save(lines);
      }

      await queryRunner.commitTransaction();
      return this.findOne(employerId, declaration.id, user);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(
    employerIdParam: string | undefined,
    paginationQuery: PaginationQueryDto,
    user: User,
  ): Promise<PageDto<Declaration>> {
    const employerId = this.resolveEmployerId(employerIdParam, user);
    const { limit, page, skip } = paginationQuery;

    const [entities, itemCount] = await this.declarationRepository.findAndCount(
      {
        where: { employerId },
        skip,
        take: limit,
        order: { period: 'DESC' },
      },
    );

    const pageMetaDto = new PageMetaDto(page ?? 1, limit ?? 20, itemCount);
    return new PageDto(entities, pageMetaDto);
  }

  async findOne(
    employerIdParam: string | undefined,
    id: string,
    user: User,
  ): Promise<Declaration> {
    const employerId = this.resolveEmployerId(employerIdParam, user);
    const declaration = await this.declarationRepository.findOne({
      where: { id, employerId },
      relations: ['contributionLines', 'contributionLines.employee'],
    });

    if (!declaration) {
      throw new NotFoundException(`Declaration with ID ${id} not found`);
    }
    return declaration;
  }

  async submit(
    employerIdParam: string | undefined,
    id: string,
    user: User,
  ): Promise<Declaration> {
    const employerId = this.resolveEmployerId(employerIdParam, user);
    const declaration = await this.findOne(employerId, id, user);
    if (declaration.status !== DeclarationStatus.DRAFT) {
      throw new BadRequestException(
        'Only DRAFT declarations can be submitted.',
      );
    }
    declaration.status = DeclarationStatus.SUBMITTED;
    declaration.submittedAt = new Date();
    return this.declarationRepository.save(declaration);
  }

  async updateStatus(
    id: string,
    status: DeclarationStatus,
  ): Promise<Declaration> {
    const declaration = await this.declarationRepository.findOne({
      where: { id },
    });
    if (!declaration) {
      throw new NotFoundException(`Declaration with ID ${id} not found`);
    }

    if (declaration.status !== DeclarationStatus.SUBMITTED) {
      throw new BadRequestException(
        'Can only update status of SUBMITTED declarations.',
      );
    }

    declaration.status = status;
    return this.declarationRepository.save(declaration);
  }

  async getSummary(
    employerIdParam: string | undefined,
    user: User,
    from?: string,
    to?: string,
  ) {
    const employerId = this.resolveEmployerId(employerIdParam, user);

    const query = this.declarationRepository
      .createQueryBuilder('decl')
      .select('decl.period', 'period')
      .addSelect('COUNT(DISTINCT decl.id)', 'declarationCount')
      .addSelect('COALESCE(SUM(cl.pension_amount), 0)', 'totalPension')
      .addSelect('COALESCE(SUM(cl.medical_amount), 0)', 'totalMedical')
      .addSelect('COALESCE(SUM(cl.maternity_amount), 0)', 'totalMaternity')
      .addSelect('COALESCE(SUM(cl.total), 0)', 'totalAmount')
      .leftJoin('decl.contributionLines', 'cl')
      .where('decl.employer_id = :employerId', { employerId })
      .andWhere('decl.status IN (:...statuses)', {
        statuses: [DeclarationStatus.SUBMITTED, DeclarationStatus.VALIDATED],
      });

    if (from) {
      query.andWhere('decl.period >= :from', { from });
    }
    if (to) {
      query.andWhere('decl.period <= :to', { to });
    }

    query.groupBy('decl.period').orderBy('decl.period', 'DESC');

    interface RawSummary {
      period: string;
      declarationCount: string;
      totalPension: string;
      totalMedical: string;
      totalMaternity: string;
      totalAmount: string;
    }

    const results = await query.getRawMany();

    return results.map((row: RawSummary) => ({
      period: row.period,
      declarationCount: Number(row.declarationCount),
      totalPension: Number(row.totalPension),
      totalMedical: Number(row.totalMedical),
      totalMaternity: Number(row.totalMaternity),
      totalAmount: Number(row.totalAmount),
    }));
  }
}
