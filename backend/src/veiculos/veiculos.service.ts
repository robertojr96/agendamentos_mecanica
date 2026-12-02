import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateVeiculoDto } from './dto/create-veiculo.dto.js';
import { UpdateVeiculoDto } from './dto/update-veiculo.dto.js';

@Injectable()
export class VeiculosService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.veiculos.findMany({
      include: { cliente: { select: { id: true, nome: true } } },
      orderBy: { placa: 'asc' },
    });
  }

  async findOne(id: number) {
    const veiculo = await this.prisma.veiculos.findUnique({
      where: { id },
      include: { cliente: { select: { id: true, nome: true } } },
    });
    if (!veiculo) throw new NotFoundException('Veículo não encontrado.');
    return veiculo;
  }

  async create(dto: CreateVeiculoDto) {
    await this.assertClienteExists(dto.clienteId);
    try {
      return await this.prisma.veiculos.create({
        data: dto,
        include: { cliente: { select: { id: true, nome: true } } },
      });
    } catch (error) {
      this.throwForDuplicatePlate(error);
      throw error;
    }
  }

  async update(id: number, dto: UpdateVeiculoDto) {
    await this.findOne(id);
    if (dto.clienteId !== undefined) {
      await this.assertClienteExists(dto.clienteId);
    }
    try {
      return await this.prisma.veiculos.update({
        where: { id },
        data: dto,
        include: { cliente: { select: { id: true, nome: true } } },
      });
    } catch (error) {
      this.throwForDuplicatePlate(error);
      throw error;
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    try {
      return await this.prisma.veiculos.delete({ where: { id } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new ConflictException(
          'Não é possível excluir um veículo com agendamentos.',
        );
      }
      throw error;
    }
  }

  private async assertClienteExists(clienteId: number) {
    const cliente = await this.prisma.clientes.findUnique({
      where: { id: clienteId },
      select: { id: true },
    });
    if (!cliente) throw new NotFoundException('Cliente não encontrado.');
  }

  private throwForDuplicatePlate(error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('Já existe um veículo com esta placa.');
    }
  }
}
