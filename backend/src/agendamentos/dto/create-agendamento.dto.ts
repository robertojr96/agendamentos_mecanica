import { Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
  MaxLength,
} from 'class-validator';

export class CreateAgendamentoDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  clienteId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  veiculoId: number;

  @IsDateString()
  dataHora: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  servico: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  observacoes?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  valor?: number;
}
