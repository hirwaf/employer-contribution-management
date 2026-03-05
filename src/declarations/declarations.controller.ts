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
  ApiParam,
} from '@nestjs/swagger';
import { DeclarationsService } from './declarations.service';
import { CreateDeclarationDto } from './dto/create-declaration.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role, User } from '../users/entities/user.entity';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { DeclarationStatus } from './entities/declaration.entity';

@ApiTags('Declarations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('declarations')
export class DeclarationsController {
  constructor(private readonly declarationsService: DeclarationsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.EMPLOYER)
  @ApiOperation({
    summary: 'Create a draft declaration and auto-calculate contribution lines',
  })
  @ApiResponse({
    status: 201,
    description: 'Draft declaration successfully created.',
  })
  @ApiResponse({
    status: 409,
    description: 'Declaration for period already exists.',
  })
  createDraft(
    @Query('employerId') employerId: string | undefined,
    @Body() createDeclarationDto: CreateDeclarationDto,
    @CurrentUser() user: User,
  ) {
    return this.declarationsService.createDraft(
      employerId,
      createDeclarationDto,
      user,
    );
  }

  @Get()
  @Roles(Role.ADMIN, Role.EMPLOYER)
  @ApiOperation({ summary: 'List declarations for an employer' })
  findAll(
    @Query('employerId') employerId: string | undefined,
    @Query() paginationQuery: PaginationQueryDto,
    @CurrentUser() user: User,
  ) {
    return this.declarationsService.findAll(employerId, paginationQuery, user);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.EMPLOYER)
  @ApiOperation({ summary: 'Get a declaration by id with contribution lines' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  findOne(
    @Query('employerId') employerId: string | undefined,
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () => new NotFoundException('Declaration not found'),
      }),
    )
    id: string,
    @CurrentUser() user: User,
  ) {
    return this.declarationsService.findOne(employerId, id, user);
  }

  @Post(':id/submit')
  @Roles(Role.ADMIN, Role.EMPLOYER)
  @ApiOperation({ summary: 'Submit a draft declaration' })
  @ApiResponse({ status: 200, description: 'Declaration submitted.' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  submit(
    @Query('employerId') employerId: string | undefined,
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () => new NotFoundException('Declaration not found'),
      }),
    )
    id: string,
    @CurrentUser() user: User,
  ) {
    return this.declarationsService.submit(employerId, id, user);
  }

  @Patch(':id/status')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Update declaration status (Admin only - Validate/Reject)',
  })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  updateStatus(
    @Param(
      'id',
      new ParseUUIDPipe({
        exceptionFactory: () => new NotFoundException('Declaration not found'),
      }),
    )
    id: string,
    @Body('status') status: DeclarationStatus,
  ) {
    return this.declarationsService.updateStatus(id, status);
  }

  @Get('contributions/summary')
  @Roles(Role.ADMIN, Role.EMPLOYER)
  @ApiOperation({ summary: 'Get contributions summary grouped by month' })
  getSummary(
    @Query('employerId') employerId: string | undefined,
    @CurrentUser() user: User,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.declarationsService.getSummary(employerId, user, from, to);
  }
}
