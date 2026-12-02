import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service.js';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';

vi.mock('bcrypt', () => ({
  hash: vi.fn(),
  compare: vi.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  const prisma = {
    usuarios: {
      create: vi.fn(),
      findUnique: vi.fn(),
    },
  };
  const jwtService = {
    signAsync: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('hashes the password and returns a JWT on registration', async () => {
    vi.mocked(bcrypt.hash).mockResolvedValue('hashed-password');
    prisma.usuarios.create.mockResolvedValue({
      id: 1,
      nome: 'Oficina',
      email: 'oficina@example.com',
    });
    jwtService.signAsync.mockResolvedValue('signed-token');

    await expect(
      service.register({
        nome: 'Oficina',
        email: 'oficina@example.com',
        senha: 'senha-segura',
      }),
    ).resolves.toEqual({
      accessToken: 'signed-token',
      user: { id: 1, nome: 'Oficina', email: 'oficina@example.com' },
    });
    expect(prisma.usuarios.create).toHaveBeenCalledWith({
      data: {
        nome: 'Oficina',
        email: 'oficina@example.com',
        senha: 'hashed-password',
      },
    });
  });

  it('rejects login when the account does not exist', async () => {
    prisma.usuarios.findUnique.mockResolvedValue(null);

    await expect(
      service.login({ email: 'missing@example.com', senha: 'senha' }),
    ).rejects.toThrow('E-mail ou senha inválidos.');
    expect(bcrypt.compare).not.toHaveBeenCalled();
  });

  it('returns a JWT without exposing the stored password on successful login', async () => {
    prisma.usuarios.findUnique.mockResolvedValue({
      id: 2,
      nome: 'Mecânica',
      email: 'mecanica@example.com',
      senha: 'hashed-password',
    });
    vi.mocked(bcrypt.compare).mockResolvedValue(true);
    jwtService.signAsync.mockResolvedValue('signed-token');

    await expect(
      service.login({
        email: 'mecanica@example.com',
        senha: 'senha-segura',
      }),
    ).resolves.toEqual({
      accessToken: 'signed-token',
      user: { id: 2, nome: 'Mecânica', email: 'mecanica@example.com' },
    });
  });

  it('validates the authenticated user from token subject', async () => {
    prisma.usuarios.findUnique.mockResolvedValue({
      id: 2,
      nome: 'Mecânica',
      email: 'mecanica@example.com',
    });

    await expect(service.getAuthenticatedUser(2)).resolves.toEqual({
      valid: true,
      user: { id: 2, nome: 'Mecânica', email: 'mecanica@example.com' },
    });

    prisma.usuarios.findUnique.mockResolvedValue(null);
    await expect(service.getAuthenticatedUser(99)).rejects.toThrow(
      'Sessão inválida ou usuário removido.',
    );
  });
});
