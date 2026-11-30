import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const catchPokemonSchema = z.object({
  pokemon: z.union([z.string().min(1), z.number().int().positive()]),
});

export class TeamController {
  async catch(req: Request, res: Response) {
    const parsed = catchPokemonSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: 'Informe o nome ou ID da PokéAPI do Pokémon (ex: "pikachu" ou 25).',
      });
    }

    const trainerId = req.user!.id;
    const query = String(parsed.data.pokemon).toLowerCase().trim();

    const activeCount = await prisma.capturedPokemon.count({
      where: { trainerId, isActive: true },
    });

    if (activeCount >= 6) {
      return res.status(400).json({
        status: 'error',
        message: 'Seu time já atingiu o limite máximo de 6 Pokémons ativos.',
      });
    }

    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${query}`);
    if (!response.ok) {
      return res.status(404).json({
        status: 'error',
        message: `Pokémon "${query}" não encontrado na PokéAPI.`,
      });
    }

    const pokeData: any = await response.json();

    const tipos = pokeData.types.map((t: any) => t.type.name).join(', ');
    const hpBase = pokeData.stats.find((s: any) => s.stat.name === 'hp')?.base_stat ?? 50;
    const ataqueBase = pokeData.stats.find((s: any) => s.stat.name === 'attack')?.base_stat ?? 50;
    const defesaBase = pokeData.stats.find((s: any) => s.stat.name === 'defense')?.base_stat ?? 50;

    const captured = await prisma.capturedPokemon.create({
      data: {
        trainerId,
        pokeApiId: pokeData.id,
        nome: pokeData.name,
        imagemUrl: pokeData.sprites?.front_default ?? '',
        tipos,
        hpBase,
        ataqueBase,
        defesaBase,
        isActive: true,
      },
    });

    return res.status(201).json(captured);
  }

  async release(req: Request, res: Response) {
    const captureId = req.params.captureId as string;
    const trainerId = req.user!.id;

    const capture = await prisma.capturedPokemon.findUnique({
      where: { id: captureId },
    });

    if (!capture) {
      return res.status(404).json({
        status: 'error',
        message: 'Registro de captura não encontrado.',
      });
    }

    if (capture.trainerId !== trainerId) {
      return res.status(403).json({
        status: 'error',
        message: 'Acesso negado: você não pode soltar um Pokémon de outro treinador.',
      });
    }

    await prisma.capturedPokemon.delete({
      where: { id: captureId },
    });

    return res.status(204).send();
  }
}