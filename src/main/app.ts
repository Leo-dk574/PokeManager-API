import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { pokemonRoutes } from '../infrastructure/http/routes/pokemon.routes';
import { trainerRoutes } from '../infrastructure/http/routes/trainer.routes';
import { pokedexRoutes } from '../infrastructure/http/routes/pokedex.routes';
import { authRoutes } from '../infrastructure/http/routes/auth.routes';
import { teamRoutes } from '../infrastructure/http/routes/team.routes';
import { setupSwagger } from './config/swagger';
import { AppError } from '../domain/errors/app.error';

const app = express();

// Segurança e CORS (configurado para não bloquear os scripts/CSS do Swagger UI)
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());

// Documentação Swagger
setupSwagger(app);

app.get('/', (req: Request, res: Response) => {
  return res.status(200).json({
    message: 'PokeManager API está online!',
    docs: '/swagger',
  });
});

// Rotas da API (TODAS antes do middleware de erro)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/me/team', teamRoutes);
app.use('/api/v1/pokemons', pokemonRoutes);
app.use('/api/v1', trainerRoutes);
app.use('/api/v1', pokedexRoutes);

// Middleware Global de Erros (sempre por último)
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
  }

  console.error('Erro não tratado:', err);

  return res.status(500).json({
    status: 'error',
    message: 'Erro interno do servidor.',
  });
});

export { app };