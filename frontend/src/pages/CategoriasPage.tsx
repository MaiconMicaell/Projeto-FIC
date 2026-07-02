import { useEffect, useState, type FormEvent } from 'react';
import { categoriasApi } from '../api';
import type { Categoria, Curso } from '../types';
import {
  EmptyState,
  ErrorBanner,
  Field,
  Loading,
  Modal,
  inputClass,
} from '../components/ui';

const categoriaVazia = { nome: '', descricao: '' };

export function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const [formAberto, setFormAberto] = useState(false);
  const [editando, setEditando] = useState<Categoria | null>(null);
  const [form, setForm] = useState<typeof categoriaVazia>(categoriaVazia);

  // +listarCursos()
  const [cursosDe, setCursosDe] = useState<Categoria | null>(null);
  const [cursosDaCategoria, setCursosDaCategoria] = useState<Curso[]>([]);
  const [carregandoCursos, setCarregandoCursos] = useState(false);

  async function carregar() {
    setCarregando(true);
    setErro('');
    try {
      setCategorias(await categoriasApi.listar());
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
    setForm(categoriaVazia);
    setFormAberto(true);
  }

  function abrirEditar(c: Categoria) {
    setEditando(c);
    setForm({ nome: c.nome, descricao: c.descricao });
    setFormAberto(true);
  }

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    try {
      if (editando) {
        await categoriasApi.atualizar(editando.id, form);
      } else {
        await categoriasApi.criar(form);
      }
      setFormAberto(false);
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function remover(c: Categoria) {
    if (!confirm(`Remover a categoria "${c.nome}"?`)) return;
    setErro('');
    try {
      await categoriasApi.remover(c.id);
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function listarCursos(c: Categoria) {
    setCursosDe(c);
    setCarregandoCursos(true);
    try {
      // tenta o endpoint dedicado; se não existir, usa a relação carregada
      const cursos = await categoriasApi
        .listarCursos(c.id)
        .catch(async () => (await categoriasApi.buscar(c.id)).cursos ?? []);
      setCursosDaCategoria(cursos);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCarregandoCursos(false);
    }
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Categorias</h1>
          <p className="text-sm text-slate-500">
            Categorias que organizam os cursos FIC
          </p>
        </div>
        <button
          onClick={abrirCriar}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          + Nova categoria
        </button>
      </div>

      {erro && <ErrorBanner message={erro} />}

      {carregando ? (
        <Loading />
      ) : categorias.length === 0 ? (
        <EmptyState message="Nenhuma categoria cadastrada. Clique em “Nova categoria” para começar." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categorias.map((c) => (
            <div
              key={c.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5"
            >
              <h2 className="font-semibold text-slate-800">{c.nome}</h2>
              <p className="mt-1 flex-1 text-sm text-slate-500">
                {c.descricao || 'Sem descrição.'}
              </p>
              <div className="mt-4 flex gap-3 border-t border-slate-100 pt-3 text-sm">
                <button
                  onClick={() => listarCursos(c)}
                  className="font-medium text-emerald-700 hover:underline"
                >
                  Listar cursos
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
        title={editando ? 'Editar categoria' : 'Nova categoria'}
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
            />
          </Field>
          <Field label="Descrição">
            <textarea
              className={inputClass}
              rows={3}
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
            />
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

      {/* Modal listarCursos() */}
      <Modal
        title={`Cursos da categoria “${cursosDe?.nome ?? ''}”`}
        open={!!cursosDe}
        onClose={() => setCursosDe(null)}
      >
        {carregandoCursos ? (
          <Loading />
        ) : cursosDaCategoria.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-500">
            Esta categoria ainda não possui cursos.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {cursosDaCategoria.map((curso) => (
              <li key={curso.id} className="py-3">
                <p className="font-medium text-slate-800">{curso.titulo}</p>
                <p className="text-sm text-slate-500">
                  {curso.descricao} · {curso.cargaHoraria}h
                </p>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </div>
  );
}
