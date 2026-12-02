import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class AtendimentosService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.atendimentos.findMany({
      include: {
        agendamento: {
          include: {
            cliente: { select: { id: true, nome: true, telefone: true } },
            veiculo: {
              select: { id: true, placa: true, marca: true, modelo: true, ano: true },
            },
          },
        },
      },
      orderBy: { concluidoEm: 'desc' },
    });
  }
}
