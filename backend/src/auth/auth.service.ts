import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: CreateUsuarioDto) {
    try {
      const usuario = await this.prisma.usuarios.create({
        data: {
          nome: dto.nome,
          email: dto.email,
          senha: await bcrypt.hash(dto.senha, 10),
        },
      });

      return this.createAuthResponse(usuario);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Este e-mail já está cadastrado.');
      }
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const usuario = await this.prisma.usuarios.findUnique({
      where: { email: dto.email },
    });

    if (!usuario || !(await bcrypt.compare(dto.senha, usuario.senha))) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    return this.createAuthResponse(usuario);
  }

  async getAuthenticatedUser(userId: number) {
    const usuario = await this.prisma.usuarios.findUnique({
      where: { id: userId },
      select: { id: true, nome: true, email: true },
    });

    if (!usuario) {
      throw new UnauthorizedException('Sessão inválida ou usuário removido.');
    }

    return { valid: true, user: usuario };
  }

  private async createAuthResponse(usuario: {
    id: number;
    nome: string;
    email: string;
  }) {
    const accessToken = await this.jwtService.signAsync({
      sub: usuario.id,
      email: usuario.email,
    });

    return {
      accessToken,
      user: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
      },
    };
  }
}
