import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';

const categorySelect = {
  id: true,
  nome: true,
  descricao: true,
  createdAt: true,
  updatedAt: true,
} as const;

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
export class CategoriasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCategoriaDto) {
    const existingCategoria = await this.prisma.categoria.findUnique({
      where: { nome: dto.nome },
    });

    if (existingCategoria) {
      throw new ConflictException(`Ja existe a categoria ${dto.nome}.`);
    }

    return this.prisma.categoria.create({
      data: dto,
      select: categorySelect,
    });
  }

  async findAll(nome?: string) {
    return this.prisma.categoria.findMany({
      where: nome
        ? {
            nome: {
              contains: nome,
            },
          }
        : undefined,
      select: categorySelect,
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const categoria = await this.prisma.categoria.findUnique({
      where: { id },
      select: categorySelect,
    });

    if (!categoria) {
      throw new NotFoundException(`Categoria com ID ${id} nao encontrada.`);
    }

    return categoria;
  }

  async findByName(nome: string) {
    return this.findAll(nome);
  }

  async update(id: number, dto: UpdateCategoriaDto) {
    await this.findOne(id);

    if (dto.nome !== undefined) {
      const existingCategoria = await this.prisma.categoria.findUnique({
        where: { nome: dto.nome },
      });

      if (existingCategoria && existingCategoria.id !== id) {
        throw new ConflictException(`Ja existe a categoria ${dto.nome}.`);
      }
    }

    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('Envie ao menos um campo para atualizar.');
    }

    return this.prisma.categoria.update({
      where: { id },
      data: dto,
      select: categorySelect,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.categoria.delete({
      where: { id },
    });

    return { message: 'Categoria removida com sucesso.' };
  }

  async findCursos(id: number) {
    await this.findOne(id);

    return this.prisma.curso.findMany({
      where: { categoriaId: id },
      select: courseSelect,
      orderBy: { id: 'asc' },
    });
  }
}
