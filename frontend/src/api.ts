// Camada de acesso à API NestJS do ProjetoFIC (backend em /backend)
// Configure a URL do backend no arquivo .env (VITE_API_URL)

import type {
  Usuario,
  UsuarioDTO,
  Categoria,
  CategoriaDTO,
  Curso,
  CursoDTO,
} from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

// -----------------------------------------------------------------
// Identificação do usuário logado
// Os guards do backend (AdminGuard / IdentifiedUserGuard) identificam
// o usuário pelo header "x-usuario-id".
// -----------------------------------------------------------------
const CHAVE_USUARIO = 'projetofic.usuarioId';

export function getUsuarioLogadoId(): number | null {
  const salvo = localStorage.getItem(CHAVE_USUARIO);
  return salvo ? Number(salvo) : null;
}

export function setUsuarioLogadoId(id: number | null) {
  if (id) localStorage.setItem(CHAVE_USUARIO, String(id));
  else localStorage.removeItem(CHAVE_USUARIO);
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const usuarioId = getUsuarioLogadoId();
  if (usuarioId) headers['x-usuario-id'] = String(usuarioId);

  const res = await fetch(`${API_URL}${path}`, { headers, ...options });

  if (!res.ok) {
    let message = `Erro ${res.status}`;
    try {
      const body = await res.json();
      if (body?.message) {
        message = Array.isArray(body.message)
          ? body.message.join(', ')
          : body.message;
      }
    } catch {
      /* corpo não é JSON */
    }
    throw new Error(message);
  }

  // DELETE pode retornar corpo vazio
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

// ---------- Usuários (/usuarios) ----------
export const usuariosApi = {
  listar: () => request<Usuario[]>('/usuarios'),
  buscar: (id: number) => request<Usuario>(`/usuarios/${id}`),
  criar: (dto: UsuarioDTO) =>
    request<Usuario>('/usuarios', { method: 'POST', body: JSON.stringify(dto) }),
  atualizar: (id: number, dto: Partial<UsuarioDTO>) =>
    request<Usuario>(`/usuarios/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(dto),
    }),
  remover: (id: number) =>
    request<void>(`/usuarios/${id}`, { method: 'DELETE' }),
  // GET /usuarios/:id/cursos — cursos em que o usuário está matriculado
  listarCursos: (id: number) => request<Curso[]>(`/usuarios/${id}/cursos`),
};

// ---------- Categorias (/categorias) ----------
// Criar, editar e excluir exigem usuário ADMIN identificado (AdminGuard)
export const categoriasApi = {
  listar: () => request<Categoria[]>('/categorias'),
  buscar: (id: number) => request<Categoria>(`/categorias/${id}`),
  // GET /categorias/:id/cursos — +listarCursos() do diagrama
  listarCursos: (id: number) => request<Curso[]>(`/categorias/${id}/cursos`),
  criar: (dto: CategoriaDTO) =>
    request<Categoria>('/categorias', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),
  atualizar: (id: number, dto: Partial<CategoriaDTO>) =>
    request<Categoria>(`/categorias/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(dto),
    }),
  remover: (id: number) =>
    request<void>(`/categorias/${id}`, { method: 'DELETE' }),
};

// ---------- Cursos (/cursos) ----------
export const cursosApi = {
  listar: () => request<Curso[]>('/cursos'),
  buscar: (id: number) => request<Curso>(`/cursos/${id}`),
  criar: (dto: CursoDTO) =>
    request<Curso>('/cursos', { method: 'POST', body: JSON.stringify(dto) }),
  atualizar: (id: number, dto: Partial<CursoDTO>) =>
    request<Curso>(`/cursos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(dto),
    }),
  // Exige ADMIN (AdminGuard)
  remover: (id: number) => request<void>(`/cursos/${id}`, { method: 'DELETE' }),

  // GET /cursos/:id/usuarios — usuários matriculados
  listarUsuarios: (id: number) => request<Usuario[]>(`/cursos/${id}/usuarios`),

  // POST /cursos/:cursoId/usuarios/:usuarioId — inscreverEmCurso / adicionarUsuario
  inscreverUsuario: (cursoId: number, usuarioId: number) =>
    request<Curso>(`/cursos/${cursoId}/usuarios/${usuarioId}`, {
      method: 'POST',
    }),
  // DELETE /cursos/:cursoId/usuarios/:usuarioId — cancelarInscricao / removerUsuario
  cancelarInscricao: (cursoId: number, usuarioId: number) =>
    request<Curso>(`/cursos/${cursoId}/usuarios/${usuarioId}`, {
      method: 'DELETE',
    }),
};
