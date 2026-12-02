import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { AtendimentosController } from './atendimentos.controller.js';
import { AtendimentosService } from './atendimentos.service.js';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [AtendimentosController],
  providers: [AtendimentosService],
})
export class AtendimentosModule {}
