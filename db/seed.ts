// Datos de prueba para Notas y Etiquetas (historia H10.3).  Ejecuta:  npm run seed
//
// Genera 10.000 notas deterministas junto con usuarios, etiquetas jerárquicas,
// relaciones M:N, ítems de checklist e historial de versiones dentro de una transacción.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL_NOTES = 10_000;
const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');

  await client.query(
    `TRUNCATE note_versions, checklist_items, note_labels, labels, notes, users
     RESTART IDENTITY CASCADE`,
  );

  // 1. Usuarios base (1: admin, 2: user)
  await client.query(
    `INSERT INTO users (email, name, password_hash, role, created_at)
     VALUES
       ('javier@notas.local', 'Javier Silva', 'seed-hash-admin', 'admin', '2026-11-16T12:00:00Z'),
       ('demo@notas.local', 'Usuario Demo', 'seed-hash-user', 'user', '2026-11-16T12:05:00Z')`,
  );

  // 2. Etiquetas planas y jerárquicas (padre/hijo)
  await client.query(
    `INSERT INTO labels (user_id, name, color, created_at)
     VALUES
       (1, 'universidad', 'cielo', '2026-11-16T12:10:00Z'),
       (1, 'universidad/lenguaje-3', 'cielo', '2026-11-16T12:11:00Z'),
       (1, 'universidad/git', 'menta', '2026-11-16T12:12:00Z'),
       (1, 'universidad/docker', 'lavanda', '2026-11-16T12:13:00Z'),
       (1, 'trabajo', 'arena', '2026-11-16T12:14:00Z'),
       (1, 'trabajo/ideas', 'arena', '2026-11-16T12:15:00Z'),
       (1, 'personal', 'coral', '2026-11-16T12:16:00Z'),
       (1, 'personal/compras', 'menta', '2026-11-16T12:17:00Z')`,
  );

  // 3. 10.000 notas con colores, estados, fijado y Markdown ligero
  await client.query(
    `INSERT INTO notes (user_id, title, body, color, is_pinned, status, created_at, updated_at)
     SELECT
       CASE WHEN n % 10 = 0 THEN 2 ELSE 1 END,
       'Nota de prueba #' || n,
       CASE (n % 4)
         WHEN 0 THEN 'Resumen de **PostgreSQL** con \`generate_series\` para la nota #' || n
         WHEN 1 THEN 'Apunte de *TypeScript estricto* y arquitectura limpia (#' || n || ')'
         WHEN 2 THEN 'Checklist de entregas para **Lenguaje 3** - bloque #' || n
         ELSE 'Idea rápida con \`Markdown\` ligero y etiquetas jerárquicas #' || n
       END,
       (ARRAY['default', 'menta', 'cielo', 'arena', 'lavanda', 'coral'])[(n % 6) + 1],
       n <= 15,
       CASE
         WHEN n % 10 = 0 THEN 'papelera'
         WHEN n % 5 = 0 THEN 'archivada'
         ELSE 'activa'
       END,
       TIMESTAMPTZ '2026-12-01 12:00:00+00' - (n || ' minutes')::interval,
       TIMESTAMPTZ '2026-12-01 12:00:00+00' - (n || ' minutes')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_NOTES],
  );

  // 4. Relación M:N entre notas y etiquetas (1 etiqueta principal por nota)
  await client.query(
    `INSERT INTO note_labels (note_id, label_id, assigned_at)
     SELECT
       n,
       ((n - 1) % 8) + 1,
       TIMESTAMPTZ '2026-12-01 12:00:00+00' - (n || ' minutes')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_NOTES],
  );

  // 5. Ítems de checklist para las primeras 500 notas (1.500 ítems)
  await client.query(
    `INSERT INTO checklist_items (note_id, content, is_checked, position)
     SELECT
       n,
       'Paso ' || pos || ' de la nota #' || n,
       (n + pos) % 2 = 0,
       pos - 1
     FROM generate_series(1, 500) AS n
     CROSS JOIN generate_series(1, 3) AS pos`,
  );

  // 6. Historial de versiones para las primeras 500 notas
  await client.query(
    `INSERT INTO note_versions (note_id, title, body, created_at)
     SELECT
       n,
       'Borrador inicial #' || n,
       'Versión anterior guardada antes de editar la nota #' || n,
       TIMESTAMPTZ '2026-12-01 11:00:00+00' - (n || ' minutes')::interval
     FROM generate_series(1, 500) AS n`,
  );

  await client.query('COMMIT');
  console.log(
    `Listo: ${TOTAL_NOTES.toLocaleString('es-VE')} notas, 8 etiquetas, 1.500 ítems de checklist y 500 versiones insertadas.`,
  );
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}