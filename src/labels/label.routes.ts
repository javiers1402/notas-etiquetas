import { Router } from 'express';
import { z } from 'zod';
import { LabelInput } from './label.model.ts';
import type { LabelRepository } from './label.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createLabelRouter(labels: LabelRepository): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await labels.list());
  });

  router.post('/', async (req, res) => {
    const input = LabelInput.parse(req.body);
    try {
      res.status(201).json(await labels.create(input));
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === '23505') {
        res.status(409).json({ error: 'Ya existe una etiqueta con ese nombre' });
        return;
      }
      throw error;
    }
  });

  router.delete('/:id', async (req, res) => {
    const removed = await labels.remove(IdParam.parse(req.params.id));
    if (!removed) {
      res.status(404).json({ error: 'Etiqueta no encontrada' });
      return;
    }
    res.status(204).end();
  });

  return router;
}
