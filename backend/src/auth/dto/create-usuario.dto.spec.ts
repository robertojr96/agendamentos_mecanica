import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { CreateUsuarioDto } from './create-usuario.dto.js';

describe('CreateUsuarioDto', () => {
  const validationPipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
  const metadata = { type: 'body' as const, metatype: CreateUsuarioDto };

  it('rejects invalid credentials and unexpected fields', async () => {
    await expect(
      validationPipe.transform(
        {
          nome: 'A',
          email: 'email-invalido',
          senha: 'curta',
          admin: true,
        },
        metadata,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
