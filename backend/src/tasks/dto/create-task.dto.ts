import { Type } from 'class-transformer';
import { IsInt, IsString, Min, MinLength } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @MinLength(2)
  titulo!: string;

  @IsString()
  @MinLength(2)
  descricao!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  cargaHoraria!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoriaId!: number;
}
