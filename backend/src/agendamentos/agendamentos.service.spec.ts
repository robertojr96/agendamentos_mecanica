import { BadRequestException } from '@nestjs/common';
import { StatusAgendamento } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AgendamentosService } from './agendamentos.service.js';

describe('AgendamentosService', () => {
  const transaction = {
    agendamentos: {
      update: vi.fn(),
      findUniqueOrThrow: vi.fn(),
    },
    atendimentos: {
      upsert: vi.fn(),
    },
  };
  const prisma = {
    agendamentos: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    veiculos: {
      findFirst: vi.fn(),
    },
    $transaction: vi.fn(),
  };
  let service: AgendamentosService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AgendamentosService(prisma as unknown as PrismaService);
    prisma.$transaction.mockImplementation((callback) => callback(transaction));
  });

  it('rejects a vehicle that does not belong to the selected client', async () => {
    prisma.veiculos.findFirst.mockResolvedValue(null);

    await expect(
      service.create({
        clienteId: 1,
        veiculoId: 8,
        dataHora: '2026-12-01T10:00:00.000Z',
        servico: 'Troca de óleo',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.agendamentos.create).not.toHaveBeenCalled();
  });

  it('creates a history record when an appointment is completed', async () => {
    prisma.agendamentos.findUnique.mockResolvedValue({
      id: 3,
      clienteId: 1,
      veiculoId: 8,
      status: StatusAgendamento.EM_ANDAMENTO,
    });
    prisma.veiculos.findFirst.mockResolvedValue({ id: 8 });
    transaction.agendamentos.update.mockResolvedValue({
      id: 3,
      status: StatusAgendamento.CONCLUIDO,
      observacoes: 'Filtro substituído',
      valor: 150,
    });
    transaction.agendamentos.findUniqueOrThrow.mockResolvedValue({
      id: 3,
      status: StatusAgendamento.CONCLUIDO,
      atendimento: { id: 9 },
    });

    await service.update(3, {
      status: StatusAgendamento.CONCLUIDO,
    });

    expect(transaction.atendimentos.upsert).toHaveBeenCalledWith({
      where: { agendamentoId: 3 },
      create: {
        agendamentoId: 3,
        observacoes: 'Filtro substituído',
        valor: 150,
      },
      update: {
        observacoes: 'Filtro substituído',
        valor: 150,
      },
    });
  });

  it('updates status to EM_ANDAMENTO or CANCELADO without creating a history record', async () => {
    prisma.agendamentos.findUnique.mockResolvedValue({
      id: 4,
      clienteId: 1,
      veiculoId: 8,
      status: StatusAgendamento.AGENDADO,
    });
    prisma.veiculos.findFirst.mockResolvedValue({ id: 8 });
    transaction.agendamentos.update.mockResolvedValue({
      id: 4,
      status: StatusAgendamento.EM_ANDAMENTO,
    });
    transaction.agendamentos.findUniqueOrThrow.mockResolvedValue({
      id: 4,
      status: StatusAgendamento.EM_ANDAMENTO,
      atendimento: null,
    });

    await service.update(4, { status: StatusAgendamento.EM_ANDAMENTO });
    expect(transaction.atendimentos.upsert).not.toHaveBeenCalled();

    transaction.agendamentos.update.mockResolvedValue({
      id: 4,
      status: StatusAgendamento.CANCELADO,
    });
    transaction.agendamentos.findUniqueOrThrow.mockResolvedValue({
      id: 4,
      status: StatusAgendamento.CANCELADO,
      atendimento: null,
    });

    await service.update(4, { status: StatusAgendamento.CANCELADO });
    expect(transaction.atendimentos.upsert).not.toHaveBeenCalled();
  });
});
