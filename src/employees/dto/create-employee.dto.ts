import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsString,
  Length,
  Matches,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEmployeeDto {
  @ApiProperty({ example: '1199080000000000' })
  @IsString()
  @Length(16, 16)
  @Matches(/^[0-9]+$/)
  nationalId: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '1990-01-01' })
  @IsDateString()
  dateOfBirth: string;

  @ApiProperty({ example: '2023-05-01' })
  @IsDateString()
  hireDate: string;

  @ApiProperty({ example: 500000 })
  @IsNumber()
  @Min(0)
  grossSalary: number;
}
