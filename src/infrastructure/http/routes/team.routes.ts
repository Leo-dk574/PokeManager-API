import { Router } from 'express';
import { TeamController } from '../controllers/team.controller';
import { ensureAuthenticated } from '../middlewares/auth.middleware';

const teamRoutes = Router();
const teamController = new TeamController();

teamRoutes.post('/catch', ensureAuthenticated, (req, res) => {
  /*
    #swagger.tags = ['Team']
    #swagger.summary = 'Captura um Pokémon para o time do treinador autenticado'
  */
  teamController.catch(req, res);
});

teamRoutes.delete('/:captureId', ensureAuthenticated, (req, res) => {
  /*
    #swagger.tags = ['Team']
    #swagger.summary = 'Solta um Pokémon capturado (apenas o próprio dono)'
  */
  teamController.release(req, res);
});

export { teamRoutes };