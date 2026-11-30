import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { TrainerController } from '../controllers/trainer.controller';
import { validateRequest } from '../middlewares/validateRequest';
import { 
  createTrainerSchema, 
  capturePokemonBodySchema, 
  trainerIdParamSchema,
  updateTrainerRoleSchema
} from '../schemas/trainer.schema';
import { ensureAuthenticated, authorizeRoles } from '../middlewares/auth.middleware';
import { TrainerResponseDTO } from '../../../application/dtos/TrainerResponseDTO';

const trainerRoutes = Router();
const controller = new TrainerController();
const prisma = new PrismaClient();

trainerRoutes.post(
  '/trainers',
  /* 
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Cria um novo treinador'
  */
  validateRequest({ body: createTrainerSchema }),
  controller.create
);

trainerRoutes.post(
  '/trainers/:id/captures',
  /* 
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Regista a captura de um Pokémon'
  */
  validateRequest({ params: trainerIdParamSchema, body: capturePokemonBodySchema }),
  controller.capture
);

trainerRoutes.get(
  '/trainers/:id/team',
  /* 
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Lista a equipa do treinador'
  */
  validateRequest({ params: trainerIdParamSchema }),
  controller.getTeam
);

trainerRoutes.patch(
  '/trainers/:id/role',
  /* 
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Altera o perfil de acesso (role) do treinador (Apenas GYM_LEADER)'
  */
  ensureAuthenticated,
  authorizeRoles('GYM_LEADER'),
  validateRequest({ params: trainerIdParamSchema, body: updateTrainerRoleSchema }),
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const { role } = req.body;
    

    const trainer = await prisma.trainer.findUnique({ where: { id } });

    if (!trainer) {
      return res.status(404).json({
        status: 'error',
        message: 'Treinador não encontrado.',
      });
    }

    const updatedTrainer = await prisma.trainer.update({
      where: { id },
      data: { role },
    });

    return res.status(200).json(TrainerResponseDTO.toHTTP(updatedTrainer));
  }
);

export { trainerRoutes };