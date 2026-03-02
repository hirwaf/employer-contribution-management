import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { EmployersService } from '../employers/employers.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './dto/jwt-payload.interface';
import { User, Role } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private employersService: EmployersService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(registerDto.password, saltRounds);

    let user: User;

    if (registerDto.role === Role.EMPLOYER) {
      const employer = await this.employersService.create(
        {
          email: registerDto.email,
          name: registerDto.name!,
          tin: registerDto.tin!,
          sector: registerDto.sector!,
          registrationDate: registerDto.registrationDate!,
        },
        true,
      );

      try {
        user = await this.usersService.create({
          email: registerDto.email,
          passwordHash,
          role: registerDto.role,
          employer: employer,
        });
      } catch (error) {
        await this.employersService.remove(employer.id);
        throw error;
      }
    } else {
      user = await this.usersService.create({
        email: registerDto.email,
        passwordHash,
        role: registerDto.role,
      });
    }

    return this.generateToken(user);
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.generateToken(user);
  }

  private generateToken(user: User) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      userId: user.id,
    };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
