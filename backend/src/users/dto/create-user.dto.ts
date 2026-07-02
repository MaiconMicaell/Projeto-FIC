import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { TipoAcesso } from '../enums/tipo-acesso.enum';

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  nome!: string;

  @IsEmail()
  email!: string;

  @IsOptional()
  @IsEnum(TipoAcesso)
  tipoAcesso?: TipoAcesso;
}
