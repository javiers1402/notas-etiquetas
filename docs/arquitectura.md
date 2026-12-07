# Arquitectura · Notas y Etiquetas (Screaming Architecture)

Este proyecto utiliza **screaming architecture**: al abrir `src/` se entiende de inmediato que el producto trata de **notas** y **etiquetas**, sin carpetas organizadas por capas técnicas (`controllers`, `models`, `services`, `views`).

## Estructura actual de `src/`

- `src/notes/`: funcionalidad principal (modelo, SQL parametrizado, rutas `/api/notes`, cliente HTTP y vista DOM).
- `src/labels/`: etiquetas planas y jerárquicas `padre/hijo` (modelo, SQL, rutas `/api/labels`, cliente HTTP y vista DOM).
- `src/shared/`: código técnico reutilizable (`config.ts`, `db.ts`, `logger.ts`, `http-client.ts`, estructuras y algoritmos).
- `src/app/`: punto de arranque (`server.ts`, `create-app.ts` y `web/`).

## Reglas verificadas (`tests/unit/architecture.test.ts`)

1. No existen carpetas de capas técnicas dentro de `src/`.
2. Cada funcionalidad define su propio archivo `*.model.ts`.
3. `src/shared/` no importa nada de `src/notes/` ni `src/labels/`.
4. Ninguna funcionalidad importa nada de `src/app/`.
5. La funcionalidad de ejemplo `src/tasks/` fue eliminada y reemplazada.
