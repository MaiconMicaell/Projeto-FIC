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
export class IdentifiedUserGuard implements CanActivate {
  constructor(private readonly usersService: UsersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const usuarioId = resolveUserId(request);

    if (!usuarioId) {
      throw new ForbiddenException('Usuario nao identificado.');
    }

    await this.usersService.findOne(usuarioId);

    return true;
  }
}
