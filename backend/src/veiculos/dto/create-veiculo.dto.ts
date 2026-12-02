import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  Matches,
} from 'class-validator';

export class CreateVeiculoDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  clienteId: number;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString()
  @Matches(/^[A-Z0-9-]{5,10}$/)
  placa: string;

  @IsString()
  @IsNotEmpty()
  marca: string;

  @IsString()
  @MinLength(1)
  modelo: string;

  @Type(() => Number)
  @IsInt()
  @Min(1950)
  @Max(2100)
  ano: number;

  @IsOptional()
  @IsString()
  cor?: string;
}
