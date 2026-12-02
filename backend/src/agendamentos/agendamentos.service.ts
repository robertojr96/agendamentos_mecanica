import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, StatusAgendamento } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateAgendamentoDto } from './dto/create-agendamento.dto.js';
import { UpdateAgendamentoDto } from './dto/update-agendamento.dto.js';

const agendamentoInclude = {
  cliente: { select: { id: true, nome: true, telefone: true } },
  veiculo: { select: { id: true, placa: true, marca: true, modelo: true, ano: true } },
  atendimento: true,
} satisfies Prisma.AgendamentosInclude;

@Injectable()
export class AgendamentosService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.agendamentos.findMany({
      include: agendamentoInclude,
      orderBy: { dataHora: 'asc' },
    });
  }

  async findOne(id: number) {
    const agendamento = await this.prisma.agendamentos.findUnique({
      where: { id },
      include: agendamentoInclude,
    });
    if (!agendamento) throw new NotFoundException('Agendamento não encontrado.');
    return agendamento;
  }

  async create(dto: CreateAgendamentoDto) {
    await this.assertVehicleOwner(dto.clienteId, dto.veiculoId);
    return this.prisma.agendamentos.create({
      data: {
        clienteId: dto.clienteId,
        veiculoId: dto.veiculoId,
        dataHora: new Date(dto.dataHora),
        servico: dto.servico,
        observacoes: dto.observacoes,
        valor: dto.valor,
      },
      include: agendamentoInclude,
    });
  }

  async update(id: number, dto: UpdateAgendamentoDto) {
    const current = await this.findOne(id);
    if (
      current.status === StatusAgendamento.CONCLUIDO &&
      dto.status !== undefined &&
      dto.status !== StatusAgendamento.CONCLUIDO
    ) {
      throw new ConflictException(
        'Um atendimento concluído não pode voltar para a agenda.',
      );
    }

    const clienteId = dto.clienteId ?? current.clienteId;
    const veiculoId = dto.veiculoId ?? current.veiculoId;
    await this.assertVehicleOwner(clienteId, veiculoId);

    return this.prisma.$transaction(async (transaction) => {
      const updated = await transaction.agendamentos.update({
        where: { id },
        data: {
          clienteId: dto.clienteId,
          veiculoId: dto.veiculoId,
          dataHora: dto.dataHora ? new Date(dto.dataHora) : undefined,
          servico: dto.servico,
          status: dto.status,
          observacoes: dto.observacoes,
          valor: dto.valor,
        },
      });

      if (updated.status === StatusAgendamento.CONCLUIDO) {
        await transaction.atendimentos.upsert({
          where: { agendamentoId: updated.id },
          create: {
            agendamentoId: updated.id,
            observacoes: updated.observacoes,
            valor: updated.valor,
          },
          update: {
            observacoes: updated.observacoes,
            valor: updated.valor,
          },
        });
      }

      return transaction.agendamentos.findUniqueOrThrow({
        where: { id },
        include: agendamentoInclude,
      });
    });
  }

  async remove(id: number) {
    const agendamento = await this.findOne(id);
    if (agendamento.status === StatusAgendamento.CONCLUIDO) {
      throw new ConflictException(
        'O agendamento concluído faz parte do histórico e não pode ser excluído.',
      );
    }
    return this.prisma.agendamentos.delete({ where: { id } });
  }

  private async assertVehicleOwner(clienteId: number, veiculoId: number) {
    const veiculo = await this.prisma.veiculos.findFirst({
      where: { id: veiculoId, clienteId },
      select: { id: true },
    });
    if (!veiculo) {
      throw new BadRequestException(
        'O veículo selecionado não pertence ao cliente informado.',
      );
    }
  }
}
