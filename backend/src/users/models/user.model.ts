import { TipoAcesso } from '../enums/tipo-acesso.enum';

export interface User {
  id: number;
  nome: string;
  email: string;
  tipoAcesso: TipoAcesso;
}
