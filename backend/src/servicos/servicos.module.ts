import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { ServicosController } from './servicos.controller.js';
import { ServicosService } from './servicos.service.js';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [ServicosController],
  providers: [ServicosService],
})
export class ServicosModule {}
