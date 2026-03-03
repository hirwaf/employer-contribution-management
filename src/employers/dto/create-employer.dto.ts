import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EmployerStatus } from '../entities/employer.entity';

export class CreateEmployerDto {
  @ApiProperty({ example: 'employer@techcorp.rw' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'Tech Corp Ltd' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '123456789' })
  @IsString()
  @Length(9, 9)
  @Matches(/^[0-9]+$/)
  tin: string;

  @ApiProperty({ example: 'IT & Telecommunications' })
  @IsString()
  @IsNotEmpty()
  sector: string;

  @ApiProperty({ example: '2023-01-15' })
  @IsDateString()
  registrationDate: string;

  @ApiProperty({
    enum: EmployerStatus,
    required: false,
    default: EmployerStatus.ACTIVE,
  })
  @IsEnum(EmployerStatus)
  @IsOptional()
  status?: EmployerStatus;
}
