import { useEffect, useState, type FormEvent } from 'react';
import { cursosApi, categoriasApi, usuariosApi } from '../api';
import type { Categoria, Curso, Usuario } from '../types';
import {
  Badge,
  EmptyState,
  ErrorBanner,
  Field,
  Loading,
  Modal,
  inputClass,
} from '../components/ui';

const cursoVazio = {
  titulo: '',
  descricao: '',
  cargaHoraria: 20,
  categoriaId: '' as string | number,
};

export function CursosPage() {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [alunosPorCurso, setAlunosPorCurso] = useState<
    Record<number, Usuario[]>
  >({});
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const [formAberto, setFormAberto] = useState(false);
  const [editando, setEditando] = useState<Curso | null>(null);
  const [form, setForm] = useState(cursoVazio);

  // adicionarUsuario / removerUsuario
  const [gerenciandoCurso, setGerenciandoCurso] = useState<Curso | null>(null);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState('');

  async function carregar() {
    setCarregando(true);
    setErro('');
    try {
      const [c, cat, u] = await Promise.all([
        cursosApi.listar(),
        categoriasApi.listar(),
        usuariosApi.listar(),
      ]);
      setCursos(c);
      setCategorias(cat);
      setUsuarios(u);

      // GET /cursos/:id/usuarios para cada curso (a listagem não traz a relação)
      const listas = await Promise.all(
        c.map((curso) =>
          cursosApi.listarUsuarios(curso.id).catch(() => [] as Usuario[]),
        ),
      );
      const mapa: Record<number, Usuario[]> = {};
      c.forEach((curso, i) => {
        mapa[curso.id] = listas[i];
      });
      setAlunosPorCurso(mapa);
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
    setForm(cursoVazio);
    setFormAberto(true);
  }

  function abrirEditar(c: Curso) {
    setEditando(c);
    setForm({
      titulo: c.titulo,
      descricao: c.descricao,
      cargaHoraria: c.cargaHoraria,
      categoriaId: c.categoria?.id ?? c.categoriaId ?? '',
    });
    setFormAberto(true);
  }

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    // categoriaId é obrigatório no backend (CreateTaskDto)
    const dto = {
      titulo: form.titulo,
      descricao: form.descricao,
      cargaHoraria: Number(form.cargaHoraria),
      categoriaId: Number(form.categoriaId),
    };
    try {
      if (editando) {
        await cursosApi.atualizar(editando.id, dto);
      } else {
        await cursosApi.criar(dto);
      }
      setFormAberto(false);
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function remover(c: Curso) {
    if (!confirm(`Remover o curso "${c.titulo}"? (apenas ADMIN)`)) return;
    setErro('');
    try {
      await cursosApi.remover(c.id);
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function adicionarUsuario(e: FormEvent) {
    e.preventDefault();
    if (!gerenciandoCurso || !usuarioSelecionado) return;
    setErro('');
    try {
      await cursosApi.inscreverUsuario(
        gerenciandoCurso.id,
        Number(usuarioSelecionado),
      );
      setUsuarioSelecionado('');
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function removerUsuario(u: Usuario) {
    if (!gerenciandoCurso) return;
    setErro('');
    try {
      await cursosApi.cancelarInscricao(gerenciandoCurso.id, u.id);
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  const alunosDoCursoAberto = gerenciandoCurso
    ? (alunosPorCurso[gerenciandoCurso.id] ?? [])
    : [];

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Cursos</h1>
          <p className="text-sm text-slate-500">
            Cursos de Formação Inicial e Continuada
          </p>
        </div>
        <button
          onClick={abrirCriar}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          + Novo curso
        </button>
      </div>

      {erro && <ErrorBanner message={erro} />}

      {carregando ? (
        <Loading />
      ) : cursos.length === 0 ? (
        <EmptyState message="Nenhum curso cadastrado. Clique em “Novo curso” para começar." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cursos.map((c) => (
            <div
              key={c.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <h2 className="font-semibold text-slate-800">{c.titulo}</h2>
                <Badge tone="emerald">{c.cargaHoraria}h</Badge>
              </div>
              <p className="flex-1 text-sm text-slate-500">
                {c.descricao || 'Sem descrição.'}
              </p>
              <p className="mt-3 text-xs text-slate-400">
                Categoria:{' '}
                <span className="font-medium text-slate-600">
                  {c.categoria?.nome ??
                    categorias.find((cat) => cat.id === c.categoriaId)?.nome ??
                    '—'}
                </span>
                {' · '}
                Matriculados:{' '}
                <span className="font-medium text-slate-600">
                  {alunosPorCurso[c.id]?.length ?? 0}
                </span>
              </p>
              <div className="mt-4 flex gap-3 border-t border-slate-100 pt-3 text-sm">
                <button
                  onClick={() => setGerenciandoCurso(c)}
                  className="font-medium text-emerald-700 hover:underline"
                >
                  Alunos
                </button>
                <button
                  onClick={() => abrirEditar(c)}
                  className="font-medium text-slate-600 hover:underline"
                >
                  Editar
                </button>
                <button
                  onClick={() => remover(c)}
                  className="font-medium text-red-600 hover:underline"
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal criar/editar */}
      <Modal
        title={editando ? 'Editar curso' : 'Novo curso'}
        open={formAberto}
        onClose={() => setFormAberto(false)}
      >
        <form onSubmit={salvar}>
          <Field label="Título">
            <input
              className={inputClass}
              value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
              required
              minLength={2}
            />
          </Field>
          <Field label="Descrição">
            <textarea
              className={inputClass}
              rows={3}
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              required
              minLength={2}
            />
          </Field>
          <Field label="Carga horária (horas)">
            <input
              type="number"
              min={1}
              className={inputClass}
              value={form.cargaHoraria}
              onChange={(e) =>
                setForm({ ...form, cargaHoraria: Number(e.target.value) })
              }
              required
            />
          </Field>
          <Field label="Categoria">
            <select
              className={inputClass}
              value={form.categoriaId}
              onChange={(e) => setForm({ ...form, categoriaId: e.target.value })}
              required
            >
              <option value="">Selecione uma categoria…</option>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nome}
                </option>
              ))}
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

      {/* Modal alunos do curso: adicionarUsuario / removerUsuario */}
      <Modal
        title={`Alunos de “${gerenciandoCurso?.titulo ?? ''}”`}
        open={!!gerenciandoCurso}
        onClose={() => setGerenciandoCurso(null)}
      >
        <form onSubmit={adicionarUsuario} className="mb-4 flex gap-2">
          <select
            className={inputClass}
            value={usuarioSelecionado}
            onChange={(e) => setUsuarioSelecionado(e.target.value)}
            required
          >
            <option value="">Selecione um usuário…</option>
            {usuarios
              .filter(
                (u) => !alunosDoCursoAberto.some((m) => m.id === u.id),
              )
              .map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nome} ({u.email})
                </option>
              ))}
          </select>
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            Adicionar
          </button>
        </form>

        {alunosDoCursoAberto.length > 0 ? (
          <ul className="divide-y divide-slate-100">
            {alunosDoCursoAberto.map((u) => (
              <li key={u.id} className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-slate-800">{u.nome}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </div>
                <button
                  onClick={() => removerUsuario(u)}
                  className="text-sm font-medium text-red-600 hover:underline"
                >
                  Remover
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-2 text-center text-sm text-slate-500">
            Nenhum aluno matriculado neste curso.
          </p>
        )}
      </Modal>
    </div>
  );
}
