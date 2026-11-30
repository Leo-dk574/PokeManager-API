export interface TrainerEntity {
  id: string;
  nome: string;
  email: string;
  cidade?: string | null;
  role: 'TRAINER' | 'GYM_LEADER';
  createdAt: Date;
}

export class TrainerResponseDTO {
  static toHTTP(trainer: TrainerEntity) {
    return {
      id: trainer.id,
      nome: trainer.nome,
      email: trainer.email,
      cidade: trainer.cidade ?? null,
      role: trainer.role,
      createdAt: trainer.createdAt,
    };
  }
}