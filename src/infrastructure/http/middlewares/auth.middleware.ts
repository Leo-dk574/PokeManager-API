import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../../main/config/env';

export interface TokenPayload {
  sub: string;
  role: 'TRAINER' | 'GYM_LEADER';
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: 'TRAINER' | 'GYM_LEADER';
      };
    }
  }
}

export function ensureAuthenticated(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'error',
      message: 'Token de autenticação não fornecido ou malformado.',
    });
  }

  const [, token] = authHeader.split(' ');

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as TokenPayload;

    req.user = {
      id: decoded.sub,
      role: decoded.role,
    };

    return next();
  } catch {
    return res.status(401).json({
      status: 'error',
      message: 'Token inválido ou expirado.',
    });
  }
}

export function authorizeRoles(...allowedRoles: Array<'TRAINER' | 'GYM_LEADER'>) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Acesso negado: permissão insuficiente.',
      });
    }

    return next();
  };
}