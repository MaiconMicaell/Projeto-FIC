import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AdminGuard } from '../common/guards/admin.guard';
import { CategoriasController } from './categorias.controller';
import { CategoriasService } from './categorias.service';

@Module({
  imports: [UsersModule],
  controllers: [CategoriasController],
  providers: [CategoriasService, AdminGuard],
  exports: [CategoriasService],
})
export class CategoriasModule {}
