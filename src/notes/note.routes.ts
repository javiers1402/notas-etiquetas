import { Router } from 'express';
import { z } from 'zod';
import { NoteInput } from './note.model.ts';
import type { NoteRepository } from './note.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createNoteRouter(notes: NoteRepository): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await notes.list());
  });

  router.get('/:id', async (req, res) => {
    const note = await notes.findById(IdParam.parse(req.params.id));
    if (!note) {
      res.status(404).json({ error: 'Nota no encontrada' });
      return;
    }
    res.json(note);
  });

  router.post('/', async (req, res) => {
    const input = NoteInput.parse(req.body);
    res.status(201).json(await notes.create(input));
  });

  router.put('/:id', async (req, res) => {
    const note = await notes.update(IdParam.parse(req.params.id), NoteInput.parse(req.body));
    if (!note) {
      res.status(404).json({ error: 'Nota no encontrada' });
      return;
    }
    res.json(note);
  });

  router.delete('/:id', async (req, res) => {
    const removed = await notes.remove(IdParam.parse(req.params.id));
    if (!removed) {
      res.status(404).json({ error: 'Nota no encontrada' });
      return;
    }
    res.status(204).end();
  });

  return router;
}
