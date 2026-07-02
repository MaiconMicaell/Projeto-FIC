# ProjetoFIC — Sistema de Cursos de Formação Inicial e Continuada

Projeto full-stack baseado no diagrama UML do ProjetoFIC:

- **`backend/`** — API em **NestJS** com **Prisma 7 + SQLite** (usuários, categorias, cursos, matrículas, guards de acesso)
- **`frontend/`** — Interface em **React + TypeScript (TSX) + Tailwind CSS v4** (Vite)

## Como executar

### 1. Backend (porta 3000)

```bash
cd backend
npm install        # instala e prepara o banco (prisma generate + migrate + seed)
npm run start:dev
```

O seed cria dados iniciais, incluindo o usuário **Admin (admin@fic.local, ADMIN)** e categorias/cursos de exemplo.

### 2. Frontend (porta 5173)

```bash
cd frontend
npm install
npm run dev
```

Acesse **http://localhost:5173**.

## Regras de acesso (guards do backend)

O backend identifica o usuário pelo header `x-usuario-id`. No front-end, use o seletor
**"Identificado como"** no cabeçalho para escolher com qual usuário você está operando:

- Criar, editar e excluir **categorias** e excluir **cursos** → exige usuário **ADMIN**
- Matricular/cancelar matrícula → exige um usuário identificado

## Funcionalidades (conforme o diagrama UML)

| Classe | Operações na interface |
| --- | --- |
| `Usuario` | CRUD, `inscreverEmCurso`, `cancelarInscricao`, enum `TipoAcesso` (ADMIN/USUARIO) |
| `Categoria` | CRUD, `listarCursos` |
| `Curso` | CRUD, `adicionarUsuario`, `removerUsuario`, vínculo com categoria (organiza 1 → 0..*) |

## Estrutura

```
projeto-fic/
├── backend/    # API NestJS + Prisma (SQLite)
└── frontend/   # React + TSX + Tailwind (Vite)
```
