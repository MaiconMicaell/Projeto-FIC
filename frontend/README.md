# ProjetoFIC — Front-end

Front-end do sistema de cursos FIC, desenvolvido em **React + TypeScript (TSX) + Tailwind CSS v4** (Vite), consumindo a API NestJS que está na pasta `../backend`.

## Como executar

1. Suba o backend primeiro (`cd ../backend && npm install && npm run start:dev`).
2. Instale e rode o front:

   ```bash
   npm install
   npm run dev
   ```

3. Acesse `http://localhost:5173`.

A URL da API é configurada no arquivo `.env` (`VITE_API_URL=http://localhost:3000`).

## Integração com o backend

| Ação na interface | Rota consumida |
| --- | --- |
| Listar/criar/editar/excluir usuários | `GET/POST /usuarios`, `PATCH/DELETE /usuarios/:id` |
| Cursos de um usuário | `GET /usuarios/:id/cursos` |
| Listar/criar/editar/excluir categorias | `GET/POST /categorias`, `PATCH/DELETE /categorias/:id` (escrita exige ADMIN) |
| Listar cursos de uma categoria | `GET /categorias/:id/cursos` |
| Listar/criar/editar cursos | `GET/POST /cursos`, `PATCH /cursos/:id` |
| Excluir curso | `DELETE /cursos/:id` (exige ADMIN) |
| Alunos de um curso | `GET /cursos/:id/usuarios` |
| Matricular / cancelar matrícula | `POST/DELETE /cursos/:cursoId/usuarios/:usuarioId` |

A identificação do usuário é enviada no header **`x-usuario-id`** (exigido pelos guards `AdminGuard` e `IdentifiedUserGuard` do backend). Use o seletor "Identificado como" no cabeçalho da aplicação.

## Estrutura

```
src/
├── api.ts               # Camada de acesso à API + identificação do usuário
├── types.ts             # Tipos de domínio (Usuario, Categoria, Curso, TipoAcesso)
├── components/ui.tsx    # Componentes reutilizáveis (Modal, campos, badges…)
├── pages/
│   ├── UsuariosPage.tsx
│   ├── CategoriasPage.tsx
│   └── CursosPage.tsx
└── App.tsx              # Layout, navegação e seletor de identificação
```
