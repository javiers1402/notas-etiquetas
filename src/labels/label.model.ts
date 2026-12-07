import { z } from 'zod';

export const LabelInput = z.object({
  name: z.string().trim().min(1, 'El nombre de la etiqueta es obligatorio').max(80, 'Máximo 80 caracteres'),
  color: z.string().trim().min(1).max(30).default('default'),
});

export type LabelInput = z.infer<typeof LabelInput>;
export type LabelPayload = z.input<typeof LabelInput>;

export type Label = {
  id: number;
  userId: number;
  name: string;
  color: string;
  createdAt: string;
};
