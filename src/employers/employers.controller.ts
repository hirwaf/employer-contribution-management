import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseUUIDPipe,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { EmployersService } from './employers.service';
import { CreateEmployerDto } from './dto/create-employer.dto';
import { UpdateEmployerDto } from './dto/update-employer.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../users/entities/user.entity';

@ApiTags('Employers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('employers')
export class EmployersController {
  constructor(private readonly employersService: EmployersService) {}

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new employer (Admin only)' })
  @ApiResponse({ status: 201, description: 'Employer successfully created.' })
  @ApiResponse({ status: 409, description: 'TIN already exists.' })
  create(@Body() createEmployerDto: CreateEmployerDto) {
    return this.employersService.create(createEmployerDto);
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'List all employers (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated list of employers.',
  })
  findAll(@Query() paginationQuery: PaginationQueryDto) {
    return this.employersService.findAll(paginationQuery);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.EMPLOYER)
  @ApiOperation({ summary: 'Get an employer by id' })
  @ApiResponse({ status: 200, description: 'Returns the employer.' })
  @ApiResponse({ status: 404, description: 'Employer not found.' })
  findOne(
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () => new NotFoundException('Employer not found'),
      }),
    )
    id: string,
  ) {
    return this.employersService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update an employer (Admin only)' })
  @ApiResponse({ status: 200, description: 'Employer successfully updated.' })
  @ApiResponse({ status: 404, description: 'Employer not found.' })
  update(
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () => new NotFoundException('Employer not found'),
      }),
    )
    id: string,
    @Body() updateEmployerDto: UpdateEmployerDto,
  ) {
    return this.employersService.update(id, updateEmployerDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete an employer (Admin only)' })
  @ApiResponse({ status: 200, description: 'Employer successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Employer not found.' })
  remove(
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () => new NotFoundException('Employer not found'),
      }),
    )
    id: string,
  ) {
    return this.employersService.remove(id);
  }
}
