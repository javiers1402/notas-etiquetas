import type { Pool } from '../shared/db.ts';
import type { Label, LabelInput } from './label.model.ts';

type LabelRow = {
  id: number;
  user_id: number;
  name: string;
  color: string;
  created_at: Date;
};

const COLUMNS = 'id, user_id, name, color, created_at';

function toLabel(row: LabelRow): Label {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    color: row.color,
    createdAt: row.created_at.toISOString(),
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

export function createLabelRepository(pool: Pool) {
  return {
    async list(): Promise<Label[]> {
      const { rows } = await pool.query<LabelRow>(
        `SELECT ${COLUMNS} FROM labels ORDER BY name ASC, id ASC`,
      );
      return rows.map(toLabel);
    },

    async create(input: LabelInput): Promise<Label> {
      const userId = await ensureDefaultUserId(pool);
      const { rows } = await pool.query<LabelRow>(
        `INSERT INTO labels (user_id, name, color)
         VALUES ($1, $2, $3)
         RETURNING ${COLUMNS}`,
        [userId, input.name, input.color],
      );
      return toLabel(rows[0]!);
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM labels WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}

export type LabelRepository = ReturnType<typeof createLabelRepository>;
