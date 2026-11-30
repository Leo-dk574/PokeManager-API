import path from 'path';
import swaggerAutogen from 'swagger-autogen';

const doc = {
  info: {
    version: '1.0.0',
    title: 'PokéManager API',
    description:
      'API de gerenciamento de Pokémons desenvolvida para a disciplina Tópicos Especiais em Engenharia de Software (UFF)',
  },
  servers: [
    {
      url: 'https://pokemanager-api-tvj5.onrender.com',
      description: 'Servidor de Produção (Render)',
    },
    {
      url: 'http://localhost:3333',
      description: 'Servidor Local',
    },
  ],
  consumes: ['application/json'],
  produces: ['application/json'],
  tags: [
    {
      name: 'Auth',
      description: 'Endpoints de autenticação e registro de treinadores',
    },
    {
      name: 'Pokemons',
      description: 'Endpoints de gerenciamento do catálogo de Pokémons',
    },
    {
      name: 'Trainers',
      description: 'Endpoints de gerenciamento de Treinadores',
    },
    {
      name: 'Pokedex',
      description: 'Endpoints de gerenciamento da Pokédex / Capturas',
    },
    {
      name: 'Team',
      description: 'Endpoints de gerenciamento do time do treinador',
    },
  ],
  definitions: {
    Pokemon: {
      id: '65efd7eb-78e5-45d1-960a-8248c96dca82',
      nome: 'Pikachu',
      tipos: ['Eletrico'],
      nivel: 25,
      hp: 100,
    },
    CreatePokemonDto: {
      $nome: 'Pikachu',
      $tipos: ['Eletrico'],
      $nivel: 25,
      $hp: 100,
    },
    ErrorResponse: {
      error: 'Recurso não encontrado.',
    },
  },
};

const outputFile = path.resolve(process.cwd(), 'swagger-output.json');

const endpointsFiles = [
  path.resolve(__dirname, '../app.ts'),
  path.resolve(__dirname, '../../infrastructure/http/routes/auth.routes.ts'),
  path.resolve(__dirname, '../../infrastructure/http/routes/pokemon.routes.ts'),
  path.resolve(__dirname, '../../infrastructure/http/routes/trainer.routes.ts'),
  path.resolve(__dirname, '../../infrastructure/http/routes/pokedex.routes.ts'),
  path.resolve(__dirname, '../../infrastructure/http/routes/team.routes.ts'),
];

swaggerAutogen({ openapi: '3.0.0' })(outputFile, endpointsFiles, doc);