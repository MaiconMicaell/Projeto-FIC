import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Request } from 'express';
import { UsersService } from '../../users/users.service';
import { resolveUserId } from './request-user-id';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly usersService: UsersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const usuarioId = resolveUserId(request);

    if (!usuarioId) {
      throw new ForbiddenException('Acesso permitido apenas para admin.');
    }

    const usuario = await this.usersService.exists(usuarioId);

    if (!usuario || usuario.tipoAcesso !== 'ADMIN') {
      throw new ForbiddenException('Acesso permitido apenas para admin.');
    }

    return true;
  }
}
