import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../common/guards/admin.guard';
import { IdentifiedUserGuard } from '../common/guards/identified-user.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

@Controller('cursos')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(@Body() createTaskDto: CreateTaskDto) {
    return this.tasksService.create(createTaskDto);
  }

  @Get()
  findAll(@Query('titulo') titulo?: string, @Query('nome') nome?: string) {
    const search = nome ?? titulo;

    return search
      ? this.tasksService.findByName(search)
      : this.tasksService.findAll();
  }

  @Get('nome/:titulo')
  findByName(@Param('titulo') titulo: string) {
    return this.tasksService.findByName(titulo);
  }

  @Get('titulo/:titulo')
  findByTitle(@Param('titulo') titulo: string) {
    return this.tasksService.findByName(titulo);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tasksService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTaskDto: UpdateTaskDto,
  ) {
    return this.tasksService.update(id, updateTaskDto);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tasksService.remove(id);
  }

  @Get(':id/usuarios')
  findUsuarios(@Param('id', ParseIntPipe) id: number) {
    return this.tasksService.findUsuarios(id);
  }

  @Post(':cursoId/usuarios/:usuarioId')
  @UseGuards(IdentifiedUserGuard)
  inscreverUsuario(
    @Param('cursoId', ParseIntPipe) cursoId: number,
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
  ) {
    return this.tasksService.inscreverUsuario(cursoId, usuarioId);
  }

  @Delete(':cursoId/usuarios/:usuarioId')
  @UseGuards(IdentifiedUserGuard)
  cancelarInscricao(
    @Param('cursoId', ParseIntPipe) cursoId: number,
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
  ) {
    return this.tasksService.cancelarInscricao(cursoId, usuarioId);
  }
}
