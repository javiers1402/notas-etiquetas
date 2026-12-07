import { z } from 'zod';

export const NOTE_COLORS = ['default', 'menta', 'cielo', 'arena', 'lavanda', 'coral'] as const;
export const NOTE_STATUSES = ['activa', 'archivada', 'papelera'] as const;

export const NoteColor = z.enum(NOTE_COLORS);
export type NoteColor = z.infer<typeof NoteColor>;

export const NoteStatus = z.enum(NOTE_STATUSES);
export type NoteStatus = z.infer<typeof NoteStatus>;

export const NoteInput = z.object({
  title: z.string().trim().min(1, 'El título es obligatorio').max(160, 'Máximo 160 caracteres'),
  body: z.string().default(''),
  color: NoteColor.default('default'),
  isPinned: z.boolean().default(false),
  status: NoteStatus.default('activa'),
});

export type NoteInput = z.infer<typeof NoteInput>;
export type NotePayload = z.input<typeof NoteInput>;

export type Note = {
  id: number;
  userId: number;
  title: string;
  body: string;
  color: NoteColor;
  isPinned: boolean;
  status: NoteStatus;
  createdAt: string;
  updatedAt: string;
};
