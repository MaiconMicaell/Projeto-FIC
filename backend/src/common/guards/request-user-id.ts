import { Request } from 'express';

function toNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function resolveUserId(request: Request): number | undefined {
  const body = request.body as Record<string, unknown> | undefined;
  const query = request.query as Record<string, unknown> | undefined;
  const params = request.params as Record<string, unknown> | undefined;
  const headers = request.headers as Record<string, unknown>;

  return (
    toNumber(body?.usuarioId) ??
    toNumber(body?.userId) ??
    toNumber(query?.usuarioId) ??
    toNumber(query?.userId) ??
    toNumber(params?.usuarioId) ??
    toNumber(params?.userId) ??
    toNumber(headers['x-usuario-id']) ??
    toNumber(headers['x-user-id'])
  );
}
