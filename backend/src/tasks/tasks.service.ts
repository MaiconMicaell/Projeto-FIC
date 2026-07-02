import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const courseSelect = {
  id: true,
  titulo: true,
  descricao: true,
  cargaHoraria: true,
  categoriaId: true,
  createdAt: true,
  updatedAt: true,
  categoria: {
    select: {
      id: true,
      nome: true,
      descricao: true,
    },
  },
} as const;

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: {
    titulo: string;
    descricao: string;
    cargaHoraria: number;
    categoriaId: number;
  }) {
    const categoria = await this.prisma.categoria.findUnique({
      where: { id: dto.categoriaId },
      select: { id: true },
    });

    if (!categoria) {
      throw new NotFoundException(
        `Categoria com ID ${dto.categoriaId} nao encontrada.`,
      );
    }

    return this.prisma.curso.create({
      data: {
        titulo: dto.titulo,
        descricao: dto.descricao,
        cargaHoraria: dto.cargaHoraria,
        categoriaId: dto.categoriaId,
      },
      select: courseSelect,
    });
  }

  async findAll(titulo?: string) {
    return this.prisma.curso.findMany({
      where: titulo
        ? {
            titulo: {
              contains: titulo,
            },
          }
        : undefined,
      select: courseSelect,
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const curso = await this.prisma.curso.findUnique({
      where: { id },
      select: courseSelect,
    });

    if (!curso) {
      throw new NotFoundException(`Curso com ID ${id} nao encontrado.`);
    }

    return curso;
  }

  async findByName(titulo: string) {
    return this.findAll(titulo);
  }

  async update(
    id: number,
    dto: {
      titulo?: string;
      descricao?: string;
      cargaHoraria?: number;
      categoriaId?: number;
    },
  ) {
    await this.findOne(id);

    const data: {
      titulo?: string;
      descricao?: string;
      cargaHoraria?: number;
      categoriaId?: number;
    } = {};

    if (dto.titulo !== undefined) {
      data.titulo = dto.titulo;
    }

    if (dto.descricao !== undefined) {
      data.descricao = dto.descricao;
    }

    if (dto.cargaHoraria !== undefined) {
      data.cargaHoraria = dto.cargaHoraria;
    }

    if (dto.categoriaId !== undefined) {
      const categoria = await this.prisma.categoria.findUnique({
        where: { id: dto.categoriaId },
        select: { id: true },
      });

      if (!categoria) {
        throw new NotFoundException(
          `Categoria com ID ${dto.categoriaId} nao encontrada.`,
        );
      }

      data.categoriaId = dto.categoriaId;
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('Envie ao menos um campo para atualizar.');
    }

    return this.prisma.curso.update({
      where: { id },
      data,
      select: courseSelect,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.curso.delete({
      where: { id },
    });

    return { message: 'Curso removido com sucesso.' };
  }

  async findUsuarios(id: number) {
    await this.findOne(id);

    const curso = await this.prisma.curso.findUnique({
      where: { id },
      select: {
        id: true,
        titulo: true,
        usuarios: {
          orderBy: { id: 'asc' },
          select: {
            id: true,
            nome: true,
            email: true,
            tipoAcesso: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    return curso?.usuarios ?? [];
  }

  async findCursosByCategoria(categoriaId: number) {
    const categoria = await this.prisma.categoria.findUnique({
      where: { id: categoriaId },
      select: { id: true },
    });

    if (!categoria) {
      throw new NotFoundException(
        `Categoria com ID ${categoriaId} nao encontrada.`,
      );
    }

    return this.prisma.curso.findMany({
      where: { categoriaId },
      select: courseSelect,
      orderBy: { id: 'asc' },
    });
  }

  async inscreverUsuario(cursoId: number, usuarioId: number) {
    const [curso, usuario, inscricao] = await Promise.all([
      this.prisma.curso.findUnique({
        where: { id: cursoId },
        select: { id: true },
      }),
      this.prisma.usuario.findUnique({
        where: { id: usuarioId },
        select: { id: true },
      }),
      this.prisma.curso.findFirst({
        where: {
          id: cursoId,
          usuarios: {
            some: {
              id: usuarioId,
            },
          },
        },
        select: { id: true },
      }),
    ]);

    if (!curso) {
      throw new NotFoundException(`Curso com ID ${cursoId} nao encontrado.`);
    }

    if (!usuario) {
      throw new NotFoundException(
        `Usuario com ID ${usuarioId} nao encontrado.`,
      );
    }

    if (inscricao) {
      throw new ConflictException(
        `Usuario ${usuarioId} ja esta inscrito no curso ${cursoId}.`,
      );
    }

    return this.prisma.curso.update({
      where: { id: cursoId },
      data: {
        usuarios: {
          connect: {
            id: usuarioId,
          },
        },
      },
      select: courseSelect,
    });
  }

  async cancelarInscricao(cursoId: number, usuarioId: number) {
    const [curso, usuario, inscricao] = await Promise.all([
      this.prisma.curso.findUnique({
        where: { id: cursoId },
        select: { id: true },
      }),
      this.prisma.usuario.findUnique({
        where: { id: usuarioId },
        select: { id: true },
      }),
      this.prisma.curso.findFirst({
        where: {
          id: cursoId,
          usuarios: {
            some: {
              id: usuarioId,
            },
          },
        },
        select: { id: true },
      }),
    ]);

    if (!curso) {
      throw new NotFoundException(`Curso com ID ${cursoId} nao encontrado.`);
    }

    if (!usuario) {
      throw new NotFoundException(
        `Usuario com ID ${usuarioId} nao encontrado.`,
      );
    }

    if (!inscricao) {
      throw new NotFoundException(
        `Usuario ${usuarioId} nao esta inscrito no curso ${cursoId}.`,
      );
    }

    return this.prisma.curso.update({
      where: { id: cursoId },
      data: {
        usuarios: {
          disconnect: {
            id: usuarioId,
          },
        },
      },
      select: courseSelect,
    });
  }
}
