import { Injectable } from '@nestjs/common';
import { StatusAgendamento } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary() {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);

    const [
      totalClientes,
      totalVeiculos,
      agendamentosHoje,
      agendamentosAbertos,
      proximosAgendamentos,
      atendimentosRecentes,
    ] = await Promise.all([
      this.prisma.clientes.count(),
      this.prisma.veiculos.count(),
      this.prisma.agendamentos.count({
        where: {
          dataHora: { gte: todayStart, lt: tomorrowStart },
          status: { not: StatusAgendamento.CANCELADO },
        },
      }),
      this.prisma.agendamentos.count({
        where: {
          status: {
            in: [
              StatusAgendamento.AGENDADO,
              StatusAgendamento.CONFIRMADO,
              StatusAgendamento.EM_ANDAMENTO,
            ],
          },
        },
      }),
      this.prisma.agendamentos.findMany({
        where: {
          dataHora: { gte: new Date() },
          status: {
            in: [
              StatusAgendamento.AGENDADO,
              StatusAgendamento.CONFIRMADO,
              StatusAgendamento.EM_ANDAMENTO,
            ],
          },
        },
        include: {
          cliente: { select: { id: true, nome: true } },
          veiculo: { select: { placa: true, marca: true, modelo: true } },
        },
        orderBy: { dataHora: 'asc' },
        take: 5,
      }),
      this.prisma.atendimentos.findMany({
        include: {
          agendamento: {
            include: {
              cliente: { select: { nome: true } },
              veiculo: { select: { placa: true, modelo: true } },
            },
          },
        },
        orderBy: { concluidoEm: 'desc' },
        take: 5,
      }),
    ]);

    return {
      totalClientes,
      totalVeiculos,
      agendamentosHoje,
      agendamentosAbertos,
      proximosAgendamentos,
      atendimentosRecentes,
    };
  }
}
