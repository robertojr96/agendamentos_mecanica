import { Test, TestingModule } from '@nestjs/testing';
import { ClientesController } from './clientes.controller.js';
import { ClientesService } from './clientes.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { JwtService } from '@nestjs/jwt';

describe('ClientesController', () => {
  let controller: ClientesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClientesController],
      providers: [
        { provide: JwtAuthGuard, useValue: { canActivate: vi.fn(() => true) } },
        { provide: JwtService, useValue: { verifyAsync: vi.fn() } },
        {
          provide: ClientesService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<ClientesController>(ClientesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
