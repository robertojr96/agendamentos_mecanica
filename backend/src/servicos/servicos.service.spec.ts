import { ConflictException, NotFoundException } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ServicosController } from './servicos.controller.js';
import { ServicosModule } from './servicos.module.js';
import { ServicosService } from './servicos.service.js';

describe('ServicosService', () => {
  const prisma = {
    servicos: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };
  let service: ServicosService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ServicosService(prisma as unknown as PrismaService);
  });

  it('creates a service and translates duplicate name errors to ConflictException', async () => {
    prisma.servicos.create.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: '7.10.0',
      }),
    );

    await expect(
      service.create({ nome: 'Troca de óleo', valor: 150, duracaoMin: 45 }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws NotFoundException when updating or removing a missing service', async () => {
    prisma.servicos.findUnique.mockResolvedValue(null);

    await expect(service.findOne(99)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.update(99, { nome: 'Revisão' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(service.remove(99)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates and deletes an existing service', async () => {
    prisma.servicos.findUnique.mockResolvedValue({
      id: 1,
      nome: 'Troca de óleo',
    });
    prisma.servicos.update.mockResolvedValue({
      id: 1,
      nome: 'Troca de óleo sintético',
      valor: 210,
    });
    prisma.servicos.delete.mockResolvedValue({ id: 1 });

    const updated = await service.update(1, {
      nome: 'Troca de óleo sintético',
      valor: 210,
    });
    expect(updated.nome).toBe('Troca de óleo sintético');

    await service.remove(1);
    expect(prisma.servicos.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it('compiles ServicosModule with JwtAuthGuard and AuthModule dependencies', async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
    const moduleRef = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true }), ServicosModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    expect(moduleRef.get(ServicosController)).toBeInstanceOf(ServicosController);
    await moduleRef.close();
  });
});
