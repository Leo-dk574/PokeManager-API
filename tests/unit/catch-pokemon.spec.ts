import { describe, it, expect, beforeEach } from 'vitest';
import { AppError } from '../../src/domain/errors/app.error';

interface CapturedPokemonEntity {
  id: string;
  trainerId: string;
  pokemonId: number;
  nome: string;
  tipos: string[];
  spriteUrl: string;
}

class InMemoryTeamRepository {
  public items: CapturedPokemonEntity[] = [];

  async countByTrainerId(trainerId: string): Promise<number> {
    return this.items.filter((item) => item.trainerId === trainerId).length;
  }

  async create(data: Omit<CapturedPokemonEntity, 'id'>): Promise<CapturedPokemonEntity> {
    const capture: CapturedPokemonEntity = {
      id: `cap-${this.items.length + 1}`,
      ...data,
    };
    this.items.push(capture);
    return capture;
  }
}

class CatchPokemonUseCase {
  constructor(private teamRepository: InMemoryTeamRepository) {}

  async execute(input: { trainerId: string; pokemonId: number; nome: string; tipos: string[]; spriteUrl: string }) {
    const currentTeamCount = await this.teamRepository.countByTrainerId(input.trainerId);

    if (currentTeamCount >= 6) {
      throw new AppError('Limite máximo de 6 Pokémons na equipe atingido.', 400);
    }

    return this.teamRepository.create(input);
  }
}

describe('CatchPokemonUseCase (Unitário - In-Memory)', () => {
  let teamRepository: InMemoryTeamRepository;
  let sut: CatchPokemonUseCase;

  beforeEach(() => {
    teamRepository = new InMemoryTeamRepository();
    sut = new CatchPokemonUseCase(teamRepository);
  });

  it('deve permitir capturar até 6 Pokémons na equipe', async () => {
    for (let i = 1; i <= 6; i++) {
      const captured = await sut.execute({
        trainerId: 'trainer-1',
        pokemonId: i,
        nome: `pokemon-${i}`,
        tipos: ['normal'],
        spriteUrl: `https://img.com/${i}.png`,
      });
      expect(captured.id).toBeDefined();
    }

    expect(teamRepository.items).toHaveLength(6);
  });

  it('deve lançar erro 400 ao tentar capturar o 7º Pokémon', async () => {
    for (let i = 1; i <= 6; i++) {
      await sut.execute({
        trainerId: 'trainer-1',
        pokemonId: i,
        nome: `pokemon-${i}`,
        tipos: ['normal'],
        spriteUrl: `https://img.com/${i}.png`,
      });
    }

    await expect(
      sut.execute({
        trainerId: 'trainer-1',
        pokemonId: 7,
        nome: 'mewtwo',
        tipos: ['psychic'],
        spriteUrl: 'https://img.com/7.png',
      })
    ).rejects.toMatchObject({
      statusCode: 400,
    });
  });
});