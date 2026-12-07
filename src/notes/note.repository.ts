import type { Pool } from '../shared/db.ts';
import type { Note, NoteColor, NoteInput, NoteStatus } from './note.model.ts';

type NoteRow = {
  id: number;
  user_id: number;
  title: string;
  body: string;
  color: NoteColor;
  is_pinned: boolean;
  status: NoteStatus;
  created_at: Date;
  updated_at: Date;
};

const COLUMNS = 'id, user_id, title, body, color, is_pinned, status, created_at, updated_at';

function toNote(row: NoteRow): Note {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    body: row.body,
    color: row.color,
    isPinned: row.is_pinned,
    status: row.status,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

async function ensureDefaultUserId(pool: Pool): Promise<number> {
  const existing = await pool.query<{ id: number }>('SELECT id FROM users ORDER BY id ASC LIMIT 1');
  if (existing.rows[0]) return existing.rows[0].id;
  const created = await pool.query<{ id: number }>(
    `INSERT INTO users (email, name, password_hash, role)
     VALUES ('javier@notas.local', 'Javier Silva', 'local-default-hash', 'admin')
     RETURNING id`,
  );
  return created.rows[0]!.id;
}

export function createNoteRepository(pool: Pool) {
  return {
    async list(): Promise<Note[]> {
      const { rows } = await pool.query<NoteRow>(
        `SELECT ${COLUMNS} FROM notes ORDER BY is_pinned DESC, updated_at DESC, id DESC LIMIT 500`,
      );
      return rows.map(toNote);
    },

    async findById(id: number): Promise<Note | null> {
      const { rows } = await pool.query<NoteRow>(`SELECT ${COLUMNS} FROM notes WHERE id = $1`, [id]);
      return rows[0] ? toNote(rows[0]) : null;
    },

    async create(input: NoteInput): Promise<Note> {
      const userId = await ensureDefaultUserId(pool);
      const { rows } = await pool.query<NoteRow>(
        `INSERT INTO notes (user_id, title, body, color, is_pinned, status)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING ${COLUMNS}`,
        [userId, input.title, input.body, input.color, input.isPinned, input.status],
      );
      return toNote(rows[0]!);
    },

    async update(id: number, input: NoteInput): Promise<Note | null> {
      const { rows } = await pool.query<NoteRow>(
        `UPDATE notes
         SET title = $2, body = $3, color = $4, is_pinned = $5, status = $6, updated_at = now()
         WHERE id = $1
         RETURNING ${COLUMNS}`,
        [id, input.title, input.body, input.color, input.isPinned, input.status],
      );
      return rows[0] ? toNote(rows[0]) : null;
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM notes WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}

export type NoteRepository = ReturnType<typeof createNoteRepository>;
