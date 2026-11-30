import { env } from './config/env';
import { app } from './app';

const PORT = env.PORT || 3333;

app.listen(PORT, () => {
  console.log(`Servidor a rodar na porta ${PORT}`);
  console.log(`Swagger UI disponível em: http://localhost:${PORT}/swagger`);
});