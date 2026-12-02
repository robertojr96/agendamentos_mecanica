import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { VeiculosModule } from './veiculos/veiculos.module.js';
import { AgendamentosModule } from './agendamentos/agendamentos.module.js';
import { AtendimentosModule } from './atendimentos/atendimentos.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { ClientesModule } from './clientes/clientes.module.js';
import { ServicosModule } from './servicos/servicos.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    ObserveModule.forRoot({
      appKey: 'YOUR_APP_KEY',
      appSecret: 'YOUR_APP_SECRET',
      serviceId: 'mecanica-api',
    }),
    ClientesModule,
    PrismaModule,
    AuthModule,
    VeiculosModule,
    AgendamentosModule,
    AtendimentosModule,
    DashboardModule,
    ServicosModule,
  ],
  controllers: [AppController],
  providers: [AppService],
  
})
export class AppModule {}
