# Projeto FIC

API NestJS para atender ao enunciado do Projeto FIC, usando Prisma 7 com SQLite.

## Diagrama

![Diagrama UML do Projeto FIC](./UML-FIC.png)

## Visao geral

O sistema organiza:

- Usuarios
- Categorias
- Cursos

As regras principais do enunciado foram aplicadas com:

- Prisma 7
- validacao com `ValidationPipe`
- middleware de log nas rotas de curso
- guards para regras de acesso
- relacionamento entre `Usuario`, `Curso` e `Categoria`
- seed automatico com dados iniciais

## Modelo de dominio

- `Usuario`
  - `id`
  - `nome`
  - `email`
  - `tipoAcesso` (`ADMIN` ou `USUARIO`)
- `Categoria`
  - `id`
  - `nome`
  - `descricao`
- `Curso`
  - `id`
  - `titulo`
  - `descricao`
  - `cargaHoraria`
  - `categoriaId`

Relacionamentos:

- uma categoria possui varios cursos
- um curso pertence a uma categoria
- um usuario pode se matricular em varios cursos
- um curso pode ter varios usuarios matriculados

## Regras implementadas

- cadastro, listagem, busca, atualizacao e exclusao de usuarios
- cadastro, listagem, busca, atualizacao e exclusao de categorias
- cadastro, listagem, busca, atualizacao e exclusao de cursos
- matricula de usuario em curso
- cancelamento de matricula
- bloqueio de matricula duplicada
- bloqueio de matricula em curso ou usuario inexistente
- exclusao em cascata onde faz sentido
- somente admin pode criar, atualizar e excluir categorias
- somente admin pode excluir curso
- rotas de curso geram log no console com horario, metodo e rota
- consultas por nome e por id
- cursos de uma categoria
- usuarios de um curso
- cursos de um usuario

## Rotas principais

### Usuarios

- `POST /usuarios`
- `GET /usuarios`
- `GET /usuarios/:id`
- `GET /usuarios/nome/:nome`
- `PATCH /usuarios/:id`
- `DELETE /usuarios/:id`
- `GET /usuarios/:id/cursos`

### Categorias

- `POST /categorias`
- `GET /categorias`
- `GET /categorias/:id`
- `GET /categorias/nome/:nome`
- `PATCH /categorias/:id`
- `DELETE /categorias/:id`
- `GET /categorias/:id/cursos`

### Cursos

- `POST /cursos`
- `GET /cursos`
- `GET /cursos/:id`
- `GET /cursos/nome/:titulo`
- `GET /cursos/titulo/:titulo`
- `PATCH /cursos/:id`
- `DELETE /cursos/:id`
- `GET /cursos/:id/usuarios`
- `POST /cursos/:cursoId/usuarios/:usuarioId`
- `DELETE /cursos/:cursoId/usuarios/:usuarioId`

## Acesso administrativo

As rotas protegidas por admin esperam o `usuarioId` do admin em um destes lugares:

- corpo da requisicao
- query string
- params
- header `x-usuario-id`
- header `x-user-id`

Exemplo:

```http
POST /categorias?usuarioId=1
```

## Banco de dados

O projeto usa SQLite local em:

- `prisma/dev.db`

O schema Prisma fica em:

- `prisma/schema.prisma`

Se alterar o schema, rode novamente:

```bash
npx prisma db push
npx prisma generate
```

## Seed automatico

Ao instalar as dependencias, o projeto executa automaticamente o bootstrap do banco:

```bash
npm install
```

Esse processo faz:

1. `prisma generate`
2. `prisma migrate deploy`
3. `prisma db seed`

O seed recria os dados iniciais com:

- 5 usuarios
- 5 categorias
- 5 cursos
- matriculas de exemplo entre usuarios e cursos

Dados iniciais principais:

- admin: `admin@fic.local`
- usuarios: `ana@fic.local`, `bruno@fic.local`, `carla@fic.local`, `diego@fic.local`
- categorias: `Tecnologia`, `Linguagens`, `Gestao`, `Saude`, `Artes`
- cursos: `Fundamentos de Computacao`, `Ingles Instrumental`, `Planejamento e Organizacao`, `Primeiros Socorros`, `Criatividade e Expressao`

Para recriar os dados manualmente em qualquer momento:

```bash
npm run db:seed
```

## Como executar

```bash
npm ci
npm run start:dev
```

## Testes

```bash
npm run build
npm test
npm run test:e2e
```

## Observacao

O endpoint raiz `GET /` continua retornando a mensagem padrao do projeto Nest, mas a aplicacao principal esta no dominio FIC.
