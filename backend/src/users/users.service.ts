import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { TipoAcesso } from './enums/tipo-acesso.enum';

const userSelect = {
  id: true,
  nome: true,
  email: true,
  tipoAcesso: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    const email = dto.email.toLowerCase();
    const existingUser = await this.prisma.usuario.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException(`Ja existe o e-mail ${dto.email}.`);
    }

    return this.prisma.usuario.create({
      data: {
        nome: dto.nome,
        email,
        tipoAcesso: dto.tipoAcesso ?? TipoAcesso.USUARIO,
      },
      select: userSelect,
    });
  }

  async findAll(nome?: string) {
    return this.prisma.usuario.findMany({
      where: nome
        ? {
            nome: {
              contains: nome,
            },
          }
        : undefined,
      select: userSelect,
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const user = await this.prisma.usuario.findUnique({
      where: { id },
      select: userSelect,
    });

    if (!user) {
      throw new NotFoundException(`Usuario com ID ${id} nao encontrado.`);
    }

    return user;
  }

  async findByName(nome: string) {
    return this.findAll(nome);
  }

  async update(id: number, dto: UpdateUserDto) {
    await this.findOne(id);

    const data: {
      nome?: string;
      email?: string;
      tipoAcesso?: TipoAcesso;
    } = {};

    if (dto.nome !== undefined) {
      data.nome = dto.nome;
    }

    if (dto.email !== undefined) {
      const email = dto.email.toLowerCase();
      const existingUser = await this.prisma.usuario.findUnique({
        where: { email },
      });

      if (existingUser && existingUser.id !== id) {
        throw new ConflictException(`Ja existe o e-mail ${dto.email}.`);
      }

      data.email = email;
    }

    if (dto.tipoAcesso !== undefined) {
      data.tipoAcesso = dto.tipoAcesso;
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('Envie ao menos um campo para atualizar.');
    }

    return this.prisma.usuario.update({
      where: { id },
      data,
      select: userSelect,
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.usuario.delete({
      where: { id },
    });

    return { message: 'Usuario removido com sucesso.' };
  }

  async findCursos(id: number) {
    await this.findOne(id);

    const usuario = await this.prisma.usuario.findUnique({
      where: { id },
      select: {
        id: true,
        nome: true,
        cursos: {
          orderBy: { id: 'asc' },
          select: {
            id: true,
            titulo: true,
            descricao: true,
            cargaHoraria: true,
            createdAt: true,
            updatedAt: true,
            categoria: {
              select: {
                id: true,
                nome: true,
                descricao: true,
              },
            },
          },
        },
      },
    });

    return usuario?.cursos ?? [];
  }

  async exists(id: number) {
    return this.prisma.usuario.findUnique({
      where: { id },
      select: {
        id: true,
        nome: true,
        email: true,
        tipoAcesso: true,
      },
    });
  }
}
