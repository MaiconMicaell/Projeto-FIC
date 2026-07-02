import { useEffect, useState } from 'react';
import { CursosPage } from './pages/CursosPage';
import { CategoriasPage } from './pages/CategoriasPage';
import { UsuariosPage } from './pages/UsuariosPage';
import { usuariosApi, getUsuarioLogadoId, setUsuarioLogadoId } from './api';
import type { Usuario } from './types';

type Aba = 'cursos' | 'categorias' | 'usuarios';

const abas: { id: Aba; rotulo: string }[] = [
  { id: 'cursos', rotulo: 'Cursos' },
  { id: 'categorias', rotulo: 'Categorias' },
  { id: 'usuarios', rotulo: 'Usuários' },
];

export default function App() {
  const [aba, setAba] = useState<Aba>('cursos');
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [logadoId, setLogadoId] = useState<number | null>(getUsuarioLogadoId());

  // Lista os usuários para o seletor de identificação.
  // O backend usa o header "x-usuario-id" nos guards (AdminGuard exige ADMIN
  // para criar/editar/excluir categorias e excluir cursos).
  useEffect(() => {
    usuariosApi
      .listar()
      .then(setUsuarios)
      .catch(() => setUsuarios([]));
  }, []);

  function identificar(valor: string) {
    const id = valor ? Number(valor) : null;
    setLogadoId(id);
    setUsuarioLogadoId(id);
  }

  const logado = usuarios.find((u) => u.id === logadoId);

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 font-bold text-white">
              F
            </div>
            <div>
              <p className="font-semibold leading-tight text-slate-900">
                ProjetoFIC
              </p>
              <p className="text-xs text-slate-500">
                Formação Inicial e Continuada
              </p>
            </div>
          </div>

          <nav className="flex gap-1">
            {abas.map((a) => (
              <button
                key={a.id}
                onClick={() => setAba(a.id)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  aba === a.id
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {a.rotulo}
              </button>
            ))}
          </nav>

          <label className="flex items-center gap-2 text-sm text-slate-600">
            <span className="hidden sm:inline">Identificado como:</span>
            <select
              className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
              value={logadoId ?? ''}
              onChange={(e) => identificar(e.target.value)}
            >
              <option value="">Não identificado</option>
              {usuarios.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nome} ({u.tipoAcesso})
                </option>
              ))}
            </select>
          </label>
        </div>

        {logado?.tipoAcesso !== 'ADMIN' && (
          <div className="border-t border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-xs text-amber-800">
            Ações administrativas (gerenciar categorias e excluir cursos) exigem
            identificação como usuário ADMIN.
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {aba === 'cursos' && <CursosPage />}
        {aba === 'categorias' && <CategoriasPage />}
        {aba === 'usuarios' && <UsuariosPage />}
      </main>
    </div>
  );
}
