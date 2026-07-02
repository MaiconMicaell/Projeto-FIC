require('dotenv/config');

const { PrismaClient } = require('@prisma/client');
const { PrismaLibSql } = require('@prisma/adapter-libsql');

const prisma = new PrismaClient({
  adapter: new PrismaLibSql({
    url: process.env.DATABASE_URL,
  }),
});

async function main() {
  await prisma.$executeRawUnsafe('PRAGMA foreign_keys=OFF');
  await prisma.$executeRawUnsafe('DROP TABLE IF EXISTS "Task"');
  await prisma.$executeRawUnsafe('DROP TABLE IF EXISTS "User"');
  await prisma.$executeRawUnsafe('PRAGMA foreign_keys=ON');

  const summary = await prisma.$transaction(async (tx) => {
    await tx.curso.deleteMany();
    await tx.categoria.deleteMany();
    await tx.usuario.deleteMany();
    await tx.$executeRawUnsafe(
      "DELETE FROM sqlite_sequence WHERE name IN ('Curso', 'Categoria', 'Usuario')",
    );

    const categorias = await Promise.all([
      tx.categoria.create({
        data: {
          nome: 'Tecnologia',
          descricao: 'Cursos voltados para informatica e ferramentas digitais.',
        },
      }),
      tx.categoria.create({
        data: {
          nome: 'Linguagens',
          descricao: 'Cursos de idiomas e comunicacao.',
        },
      }),
      tx.categoria.create({
        data: {
          nome: 'Gestao',
          descricao: 'Cursos sobre organizacao, lideranca e processos.',
        },
      }),
      tx.categoria.create({
        data: {
          nome: 'Saude',
          descricao: 'Formacao inicial para areas de saude e bem-estar.',
        },
      }),
      tx.categoria.create({
        data: {
          nome: 'Artes',
          descricao: 'Cursos criativos e de expressao artistica.',
        },
      }),
    ]);

    const usuarios = await Promise.all([
      tx.usuario.create({
        data: {
          nome: 'Admin FIC',
          email: 'admin@fic.local',
          tipoAcesso: 'ADMIN',
        },
      }),
      tx.usuario.create({
        data: {
          nome: 'Ana Souza',
          email: 'ana@fic.local',
          tipoAcesso: 'USUARIO',
        },
      }),
      tx.usuario.create({
        data: {
          nome: 'Bruno Lima',
          email: 'bruno@fic.local',
          tipoAcesso: 'USUARIO',
        },
      }),
      tx.usuario.create({
        data: {
          nome: 'Carla Pinto',
          email: 'carla@fic.local',
          tipoAcesso: 'USUARIO',
        },
      }),
      tx.usuario.create({
        data: {
          nome: 'Diego Alves',
          email: 'diego@fic.local',
          tipoAcesso: 'USUARIO',
        },
      }),
    ]);

    const cursos = await Promise.all([
      tx.curso.create({
        data: {
          titulo: 'Fundamentos de Computacao',
          descricao: 'Noções basicas de hardware, software e uso do computador.',
          cargaHoraria: 40,
          categoriaId: categorias[0].id,
          usuarios: {
            connect: [{ id: usuarios[1].id }, { id: usuarios[2].id }],
          },
        },
      }),
      tx.curso.create({
        data: {
          titulo: 'Ingles Instrumental',
          descricao: 'Leitura e interpretacao de textos em ingles.',
          cargaHoraria: 60,
          categoriaId: categorias[1].id,
          usuarios: {
            connect: [{ id: usuarios[1].id }, { id: usuarios[3].id }],
          },
        },
      }),
      tx.curso.create({
        data: {
          titulo: 'Planejamento e Organizacao',
          descricao: 'Rotinas de planejamento pessoal e profissional.',
          cargaHoraria: 40,
          categoriaId: categorias[2].id,
          usuarios: {
            connect: [{ id: usuarios[0].id }, { id: usuarios[4].id }],
          },
        },
      }),
      tx.curso.create({
        data: {
          titulo: 'Primeiros Socorros',
          descricao: 'Introducao aos procedimentos basicos de atendimento.',
          cargaHoraria: 20,
          categoriaId: categorias[3].id,
          usuarios: {
            connect: [
              { id: usuarios[2].id },
              { id: usuarios[3].id },
              { id: usuarios[4].id },
            ],
          },
        },
      }),
      tx.curso.create({
        data: {
          titulo: 'Criatividade e Expressao',
          descricao: 'Atividades de expressao artistica e criativa.',
          cargaHoraria: 30,
          categoriaId: categorias[4].id,
          usuarios: {
            connect: [
              { id: usuarios[0].id },
              { id: usuarios[1].id },
              { id: usuarios[2].id },
              { id: usuarios[3].id },
              { id: usuarios[4].id },
            ],
          },
        },
      }),
    ]);

    return {
      categorias: categorias.length,
      usuarios: usuarios.length,
      cursos: cursos.length,
    };
  });

  console.log(`Seed concluido: ${summary.categorias} categorias, ${summary.usuarios} usuarios e ${summary.cursos} cursos.`);
}

main()
  .catch(async (error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
