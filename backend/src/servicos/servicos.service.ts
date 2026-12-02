import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateServicoDto } from './dto/create-servico.dto.js';
import { UpdateServicoDto } from './dto/update-servico.dto.js';

@Injectable()
export class ServicosService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.servicos.findMany({
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: number) {
    const servico = await this.prisma.servicos.findUnique({ where: { id } });
    if (!servico) throw new NotFoundException('Serviço não encontrado.');
    return servico;
  }

  async create(dto: CreateServicoDto) {
    try {
      return await this.prisma.servicos.create({ data: dto });
    } catch (error) {
      this.throwForDuplicateName(error);
      throw error;
    }
  }

  async update(id: number, dto: UpdateServicoDto) {
    await this.findOne(id);
    try {
      return await this.prisma.servicos.update({
        where: { id },
        data: dto,
      });
    } catch (error) {
      this.throwForDuplicateName(error);
      throw error;
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.servicos.delete({ where: { id } });
  }

  private throwForDuplicateName(error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(
        'Já existe um serviço cadastrado com este nome.',
      );
    }
  }
}
