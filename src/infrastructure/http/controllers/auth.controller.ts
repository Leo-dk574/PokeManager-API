import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { env } from '../../../main/config/env';
import { TrainerResponseDTO } from '../../../application/dtos/TrainerResponseDTO';
import { registerSchema, loginSchema } from '../schemas/auth.schema';

const prisma = new PrismaClient();

export class AuthController {
  async register(req: Request, res: Response) {
    const parsed = registerSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: 'Dados de cadastro inválidos.',
        errors: parsed.error.format(),
      });
    }

    const { nome, email, senha, cidade } = parsed.data;

    const emailExists = await prisma.trainer.findUnique({
      where: { email },
    });

    if (emailExists) {
      return res.status(409).json({
        status: 'error',
        message: 'Este e-mail já está cadastrado.',
      });
    }

    const hashedPassword = await bcrypt.hash(senha, 10);

    const trainer = await prisma.trainer.create({
      data: {
        nome,
        email,
        senha: hashedPassword,
        cidade,
      },
    });

    return res.status(201).json(TrainerResponseDTO.toHTTP(trainer));
  }

  async login(req: Request, res: Response) {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: 'Credenciais inválidas.',
        errors: parsed.error.format(),
      });
    }

    const { email, senha } = parsed.data;

    const trainer = await prisma.trainer.findUnique({
      where: { email },
    });

    if (!trainer) {
      return res.status(401).json({
        status: 'error',
        message: 'E-mail ou senha incorretos.',
      });
    }

    const passwordMatch = await bcrypt.compare(senha, trainer.senha);

    if (!passwordMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'E-mail ou senha incorretos.',
      });
    }

    const accessToken = jwt.sign(
      { role: trainer.role },
      env.JWT_SECRET,
      {
        subject: trainer.id,
        expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
      }
    );

    const refreshToken = jwt.sign(
      { role: trainer.role },
      env.JWT_REFRESH_SECRET,
      {
        subject: trainer.id,
        expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
      }
    );

    return res.status(200).json({
      trainer: TrainerResponseDTO.toHTTP(trainer),
      accessToken,
      refreshToken,
    });
  }
}