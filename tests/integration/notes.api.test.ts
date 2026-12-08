import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

beforeEach(async () => {
  await pool.query(
    'TRUNCATE note_versions, checklist_items, note_labels, labels, notes, users RESTART IDENTITY CASCADE',
  );
});

afterAll(async () => {
  await pool.end();
});

describe('API REST /api/notes y /api/labels (H5.1)', () => {
  it('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('POST y GET /api/notes crean una nota, la listan y la consultan por id', async () => {
    const created = await request(app)
      .post('/api/notes')
      .send({ title: 'Estudiar SQL', body: 'Practicar **JOIN** y transacciones', color: 'cielo' });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      id: 1,
      title: 'Estudiar SQL',
      body: 'Practicar **JOIN** y transacciones',
      color: 'cielo',
      isPinned: false,
      status: 'activa',
    });

    const list = await request(app).get('/api/notes');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);

    const byId = await request(app).get('/api/notes/1');
    expect(byId.status).toBe(200);
    expect(byId.body).toMatchObject({ id: 1, title: 'Estudiar SQL' });
  });

  it('POST /api/notes rechaza un título vacío con 400', async () => {
    const res = await request(app).post('/api/notes').send({ title: '   ' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Datos no válidos');
  });

  it('PUT /api/notes/:id edita una nota existente y responde 404 si no existe', async () => {
    await request(app).post('/api/notes').send({ title: 'Original' });
    const res = await request(app)
      .put('/api/notes/1')
      .send({ title: 'Editada', body: 'Texto actualizado', isPinned: true, status: 'archivada' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ title: 'Editada', isPinned: true, status: 'archivada' });

    const missing = await request(app).put('/api/notes/999').send({ title: 'No existe' });
    expect(missing.status).toBe(404);
  });

  it('DELETE /api/notes/:id elimina una nota y responde 404 si ya no existe', async () => {
    await request(app).post('/api/notes').send({ title: 'Temporal' });
    expect((await request(app).delete('/api/notes/1')).status).toBe(204);
    expect((await request(app).get('/api/notes/1')).status).toBe(404);
    expect((await request(app).delete('/api/notes/1')).status).toBe(404);
  });

  it('no permite inyección SQL en el título: se guarda como texto', async () => {
    const malicious = "x'); DROP TABLE notes; --";
    const res = await request(app).post('/api/notes').send({ title: malicious });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe(malicious);
    expect((await request(app).get('/api/notes')).body).toHaveLength(1);
  });

  it('crea, lista y evita etiquetas duplicadas (409)', async () => {
    const created = await request(app)
      .post('/api/labels')
      .send({ name: 'universidad/lenguaje-3', color: 'cielo' });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ name: 'universidad/lenguaje-3', color: 'cielo' });

    const duplicate = await request(app)
      .post('/api/labels')
      .send({ name: 'universidad/lenguaje-3' });
    expect(duplicate.status).toBe(409);

    const list = await request(app).get('/api/labels');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });
});
