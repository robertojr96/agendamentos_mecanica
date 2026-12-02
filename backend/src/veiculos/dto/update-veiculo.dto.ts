import { PartialType } from '@nestjs/mapped-types';
import { CreateVeiculoDto } from './create-veiculo.dto.js';

export class UpdateVeiculoDto extends PartialType(CreateVeiculoDto) {}
