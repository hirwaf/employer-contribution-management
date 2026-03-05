import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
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
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role, User } from '../users/entities/user.entity';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Employees')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Post()
  @Roles(Role.ADMIN, Role.EMPLOYER)
  @ApiOperation({ summary: 'Register a new employee' })
  @ApiResponse({ status: 201, description: 'Employee successfully created.' })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  @ApiResponse({ status: 409, description: 'National ID already exists.' })
  create(
    @Query('employerId') employerId: string | undefined,
    @Body() createEmployeeDto: CreateEmployeeDto,
    @CurrentUser() user: User,
  ) {
    return this.employeesService.create(employerId, createEmployeeDto, user);
  }

  @Get()
  @Roles(Role.ADMIN, Role.EMPLOYER)
  @ApiOperation({ summary: 'List employees for an employer' })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated list of employees.',
  })
  findAll(
    @Query('employerId') employerId: string | undefined,
    @Query() paginationQuery: PaginationQueryDto,
    @CurrentUser() user: User,
  ) {
    return this.employeesService.findAll(employerId, paginationQuery, user);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.EMPLOYER)
  @ApiOperation({ summary: 'Get an employee by id' })
  @ApiResponse({ status: 200, description: 'Returns the employee.' })
  @ApiResponse({ status: 404, description: 'Employee not found.' })
  findOne(
    @Query('employerId') employerId: string | undefined,
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () => new NotFoundException('Employee not found'),
      }),
    )
    id: string,
    @CurrentUser() user: User,
  ) {
    return this.employeesService.findOne(employerId, id, user);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.EMPLOYER)
  @ApiOperation({ summary: 'Update an employee' })
  @ApiResponse({ status: 200, description: 'Employee successfully updated.' })
  @ApiResponse({ status: 404, description: 'Employee not found.' })
  update(
    @Query('employerId') employerId: string | undefined,
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () => new NotFoundException('Employee not found'),
      }),
    )
    id: string,
    @Body() updateEmployeeDto: UpdateEmployeeDto,
    @CurrentUser() user: User,
  ) {
    return this.employeesService.update(
      employerId,
      id,
      updateEmployeeDto,
      user,
    );
  }
}
