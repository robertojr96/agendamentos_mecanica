import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { VeiculosController } from './veiculos.controller.js';
import { VeiculosService } from './veiculos.service.js';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [VeiculosController],
  providers: [VeiculosService],
})
export class VeiculosModule {}
