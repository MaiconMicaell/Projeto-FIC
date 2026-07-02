// Tipos de domínio — espelham o diagrama UML do ProjetoFIC

export const TipoAcesso = {
  ADMIN: 'ADMIN',
  USUARIO: 'USUARIO',
} as const;

export type TipoAcesso = (typeof TipoAcesso)[keyof typeof TipoAcesso];

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  tipoAcesso: TipoAcesso;
  cursos?: Curso[]; // cursos em que o usuário está matriculado (0..*)
}

export interface Categoria {
  id: number;
  nome: string;
  descricao: string;
  cursos?: Curso[]; // 1 categoria organiza 0..* cursos
}

export interface Curso {
  id: number;
  titulo: string;
  descricao: string;
  cargaHoraria: number;
  categoria?: Categoria;
  categoriaId?: number;
  usuarios?: Usuario[]; // usuários matriculados (0..*)
}

// DTOs de criação/edição (sem id)
export type UsuarioDTO = Omit<Usuario, 'id' | 'cursos'>;
export type CategoriaDTO = Omit<Categoria, 'id' | 'cursos'>;
export type CursoDTO = Omit<Curso, 'id' | 'categoria' | 'usuarios'>;
