import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateClienteDto } from './dto/create-cliente.dto.js';
import { UpdateClienteDto } from './dto/update-cliente.dto.js';

@Injectable()
export class ClientesService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateClienteDto) {
    return this.prisma.clientes.create({ data: dto });
  }

  findAll() {
    return this.prisma.clientes.findMany();
  }

  findOne(id: number) {
    return this.prisma.clientes.findUnique({ where: { id } });
  }

  update(id: number, dto: UpdateClienteDto) {
    return this.prisma.clientes.update({ where: { id }, data: dto });
  }

  remove(id: number) {
    return this.prisma.clientes.delete({ where: { id } });
  }
}