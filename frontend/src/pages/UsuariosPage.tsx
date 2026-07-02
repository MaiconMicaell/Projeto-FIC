import { useEffect, useState, type FormEvent } from 'react';
import { usuariosApi, cursosApi } from '../api';
import { TipoAcesso, type Curso, type Usuario } from '../types';
import {
  Badge,
  EmptyState,
  ErrorBanner,
  Field,
  Loading,
  Modal,
  inputClass,
} from '../components/ui';

const usuarioVazio: { nome: string; email: string; tipoAcesso: TipoAcesso } = {
  nome: '',
  email: '',
  tipoAcesso: TipoAcesso.USUARIO,
};

export function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cursosPorUsuario, setCursosPorUsuario] = useState<
    Record<number, Curso[]>
  >({});
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  // formulário (criar/editar)
  const [formAberto, setFormAberto] = useState(false);
  const [editando, setEditando] = useState<Usuario | null>(null);
  const [form, setForm] = useState<typeof usuarioVazio>(usuarioVazio);

  // matrícula
  const [matriculaUsuario, setMatriculaUsuario] = useState<Usuario | null>(null);
  const [cursoSelecionado, setCursoSelecionado] = useState('');

  async function carregar() {
    setCarregando(true);
    setErro('');
    try {
      const [u, c] = await Promise.all([
        usuariosApi.listar(),
        cursosApi.listar(),
      ]);
      setUsuarios(u);
      setCursos(c);

      // GET /usuarios/:id/cursos para cada usuário (a listagem não traz a relação)
      const listas = await Promise.all(
        u.map((usuario) =>
          usuariosApi.listarCursos(usuario.id).catch(() => [] as Curso[]),
        ),
      );
      const mapa: Record<number, Curso[]> = {};
      u.forEach((usuario, i) => {
        mapa[usuario.id] = listas[i];
      });
      setCursosPorUsuario(mapa);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  function abrirCriar() {
    setEditando(null);
    setForm(usuarioVazio);
    setFormAberto(true);
  }

  function abrirEditar(u: Usuario) {
    setEditando(u);
    setForm({ nome: u.nome, email: u.email, tipoAcesso: u.tipoAcesso });
    setFormAberto(true);
  }

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      if (editando) {
        await usuariosApi.atualizar(editando.id, form);
      } else {
        await usuariosApi.criar(form);
      }
      setFormAberto(false);
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function remover(u: Usuario) {
    if (!confirm(`Remover o usuário "${u.nome}"?`)) return;
    setErro('');
    try {
      await usuariosApi.remover(u.id);
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function inscrever(e: FormEvent) {
    e.preventDefault();
    if (!matriculaUsuario || !cursoSelecionado) return;
    setErro('');
    try {
      await cursosApi.inscreverUsuario(
        Number(cursoSelecionado),
        matriculaUsuario.id,
      );
      setMatriculaUsuario(null);
      setCursoSelecionado('');
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function cancelarInscricao(u: Usuario, c: Curso) {
    if (!confirm(`Cancelar a inscrição de ${u.nome} em "${c.titulo}"?`)) return;
    setErro('');
    try {
      await cursosApi.cancelarInscricao(c.id, u.id);
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Usuários</h1>
          <p className="text-sm text-slate-500">
            Cadastro de usuários e matrículas em cursos
          </p>
        </div>
        <button
          onClick={abrirCriar}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          + Novo usuário
        </button>
      </div>

      {erro && <ErrorBanner message={erro} />}

      {carregando ? (
        <Loading />
      ) : usuarios.length === 0 ? (
        <EmptyState message="Nenhum usuário cadastrado. Clique em “Novo usuário” para começar." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">E-mail</th>
                <th className="px-4 py-3">Tipo de acesso</th>
                <th className="px-4 py-3">Cursos matriculados</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usuarios.map((u) => {
                const meusCursos = cursosPorUsuario[u.id] ?? [];
                return (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {u.nome}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <Badge
                        tone={u.tipoAcesso === 'ADMIN' ? 'amber' : 'emerald'}
                      >
                        {u.tipoAcesso}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {meusCursos.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {meusCursos.map((c) => (
                            <button
                              key={c.id}
                              title="Clique para cancelar a inscrição"
                              onClick={() => cancelarInscricao(u, c)}
                              className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-700 hover:bg-red-100 hover:text-red-700"
                            >
                              {c.titulo} ✕
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setMatriculaUsuario(u)}
                        className="mr-2 text-sm font-medium text-emerald-700 hover:underline"
                      >
                        Matricular
                      </button>
                      <button
                        onClick={() => abrirEditar(u)}
                        className="mr-2 text-sm font-medium text-slate-600 hover:underline"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => remover(u)}
                        className="text-sm font-medium text-red-600 hover:underline"
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal criar/editar */}
      <Modal
        title={editando ? 'Editar usuário' : 'Novo usuário'}
        open={formAberto}
        onClose={() => setFormAberto(false)}
      >
        <form onSubmit={salvar}>
          <Field label="Nome">
            <input
              className={inputClass}
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
              required
              minLength={2}
            />
          </Field>
          <Field label="E-mail">
            <input
              type="email"
              className={inputClass}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </Field>
          <Field label="Tipo de acesso">
            <select
              className={inputClass}
              value={form.tipoAcesso}
              onChange={(e) =>
                setForm({ ...form, tipoAcesso: e.target.value as TipoAcesso })
              }
            >
              <option value={TipoAcesso.USUARIO}>USUARIO</option>
              <option value={TipoAcesso.ADMIN}>ADMIN</option>
            </select>
          </Field>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormAberto(false)}
              className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
            >
              Salvar
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal matrícula */}
      <Modal
        title={`Matricular ${matriculaUsuario?.nome ?? ''} em um curso`}
        open={!!matriculaUsuario}
        onClose={() => setMatriculaUsuario(null)}
      >
        <form onSubmit={inscrever}>
          <Field label="Curso">
            <select
              className={inputClass}
              value={cursoSelecionado}
              onChange={(e) => setCursoSelecionado(e.target.value)}
              required
            >
              <option value="">Selecione um curso…</option>
              {cursos
                .filter(
                  (c) =>
                    !(cursosPorUsuario[matriculaUsuario?.id ?? -1] ?? []).some(
                      (m) => m.id === c.id,
                    ),
                )
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.titulo} ({c.cargaHoraria}h)
                  </option>
                ))}
            </select>
          </Field>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setMatriculaUsuario(null)}
              className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
            >
              Confirmar matrícula
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
