import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { prisma } from '../../src/infrastructure/database/prisma/client';
import { app } from '../../src/main/app';

describe('PokeManager API - Fluxo Principal (E2E)', () => {
  const testUser = {
    nome: 'Red E2E',
    email: `red.e2e.${Date.now()}@poke.com`,
    senha: 'SenhaForte123',
  };

  let accessToken = '';
  let trainerId = '';

  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    const trainer = await prisma.trainer.findUnique({ where: { email: testUser.email } });
    if (trainer) {
      await prisma.capturedPokemon.deleteMany({ where: { trainerId: trainer.id } });
      await prisma.trainer.delete({ where: { id: trainer.id } });
    }
    await prisma.$disconnect();
  });

  it('POST /api/v1/auth/register -> deve cadastrar um treinador sem expor a senha', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(testUser);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.email).toBe(testUser.email);
    expect(res.body).not.toHaveProperty('senha');
    trainerId = res.body.id;
  });

  it('POST /api/v1/auth/login -> deve autenticar e retornar tokens JWT', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testUser.email,
        senha: testUser.senha,
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('accessToken');
    accessToken = res.body.accessToken;
  });

  it('POST /api/v1/me/team/catch -> deve bloquear captura sem token (401)', async () => {
    const res = await request(app)
      .post('/api/v1/me/team/catch')
      .send({ pokemon: 'charmander' });

    expect(res.status).toBe(401);
  });

  it('POST /api/v1/me/team/catch -> deve capturar um Pokémon autenticado (201)', async () => {
    const res = await request(app)
      .post('/api/v1/me/team/catch')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ pokemon: 'charmander' });

    expect(res.status).toBe(201);
    expect(res.body.nome).toBe('charmander');
  });

  it('GET /api/v1/trainers/:id/team -> deve listar a equipe do treinador (200)', async () => {
    const res = await request(app)
      .get(`/api/v1/trainers/${trainerId}/team`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    const teamList = Array.isArray(res.body)
      ? res.body
      : res.body.team || res.body.pokemons || res.body.data || Object.values(res.body).find(Array.isArray);

    expect(Array.isArray(teamList)).toBe(true);
    expect(teamList.length).toBeGreaterThanOrEqual(1);
    expect(teamList[0].nome).toBe('charmander');
  });
});