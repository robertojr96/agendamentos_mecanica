import { IsEmail, IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

export class CreateClienteDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  nome: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^(\(?\d{2}\)?\s?)?(\d{4,5}-?\d{4})$/, {
    message: 'telefone deve estar no formato (DD) 99999-9999 ou 9999-9999',
  })
  telefone: string;
}