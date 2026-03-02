import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MinLength,
  ValidateIf,
  Length,
  Matches,
  IsDateString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../users/entities/user.entity';

export class RegisterDto {
  @ApiProperty({ example: 'hr@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ enum: Role, example: Role.EMPLOYER })
  @IsEnum(Role)
  role: Role;

  @ApiProperty({ example: 'Tech Corp Ltd', required: false })
  @ValidateIf((o: RegisterDto) => o.role === Role.EMPLOYER)
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiProperty({ example: '123456789', required: false })
  @ValidateIf((o: RegisterDto) => o.role === Role.EMPLOYER)
  @IsString()
  @Length(9, 9)
  @Matches(/^[0-9]+$/)
  tin?: string;

  @ApiProperty({ example: 'IT & Telecommunications', required: false })
  @ValidateIf((o: RegisterDto) => o.role === Role.EMPLOYER)
  @IsString()
  @IsNotEmpty()
  sector?: string;

  @ApiProperty({ example: '2023-01-15', required: false })
  @ValidateIf((o: RegisterDto) => o.role === Role.EMPLOYER)
  @IsDateString()
  registrationDate?: string;
}
