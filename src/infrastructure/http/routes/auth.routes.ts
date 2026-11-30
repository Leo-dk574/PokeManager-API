import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authLimiter } from '../middlewares/rateLimiter.middleware';

const authRoutes = Router();
const authController = new AuthController();

authRoutes.post('/register', authLimiter, (req, res) => {
  /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Cadastra um novo treinador com senha criptografada'
  */
  authController.register(req, res);
});

authRoutes.post('/login', authLimiter, (req, res) => {
  /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Autentica o treinador e retorna Access Token e Refresh Token'
  */
  authController.login(req, res);
});

export { authRoutes };