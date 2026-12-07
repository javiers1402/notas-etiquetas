# PRD · Notas y Etiquetas

**Versión:** 0.3.0 (PRD consolidado + Modelo ER · Sprint 2)  
**Autor:** Javier Silva  
**Profesor:** Jeison Pernía  
**Materia:** Lenguaje de Programación · 2026  
**Sitio de referencia:** Google Keep  

---

## 1. Visión del producto

**Notas y Etiquetas** es una aplicación web para captura rápida y organización de conocimiento personal y técnico. Toma la velocidad de entrada y claridad visual de **Google Keep** (tarjetas de colores pastel, fijado, archivo, papelera y búsqueda inmediata) y la reinventa con una arquitectura full-stack en **TypeScript, Node.js, Express y PostgreSQL**, agregando capacidades pensadas para estudiantes y desarrolladores.

---

## 2. Usuarios objetivo

- **Estudiantes y desarrolladores:** necesitan capturar apuntes, comandos y listas de tareas sin fricción, pero con formato legible, organización escalable y respaldo de cambios.
- **Administrador del sistema:** gestiona cuentas y supervisa la operación general (rol preparado para el módulo de autenticación y autorización).

---

## 3. Requisitos funcionales (RF)

- **RF-01 · Gestión de notas (CRUD):** crear, leer, editar, fijar, archivar, enviar a papelera, restaurar y eliminar definitivamente notas.
- **RF-02 · Etiquetado flexible y jerárquico:** asignar múltiples etiquetas a cada nota con soporte para rutas `padre/hijo` (por ejemplo, `universidad/lenguaje-3`), permitiendo filtrar por categoría padre.
- **RF-03 · Formato Markdown ligero:** renderizar negritas, cursivas y fragmentos de código con vista previa en vivo y escape de HTML para prevenir XSS.
- **RF-04 · Listas de verificación (Checklists):** gestionar elementos individuales marcables y ordenables dentro de una nota.
- **RF-05 · Historial de versiones por nota:** registrar instantáneas previas al editar una nota y permitir restaurar versiones anteriores de forma atómica.
- **RF-06 · Búsqueda y ordenamiento:** buscar por título, cuerpo o etiqueta, y ordenar colecciones de forma eficiente.
- **RF-07 · Importación y exportación:** importar y exportar notas en formatos estándar (CSV / JSON) y registrar operaciones en log con descriptores de archivo.
- **RF-08 · Autenticación y roles:** registro, inicio de sesión y rutas protegidas diferenciando roles (`user` y `admin`).
- **RF-09 · Visualización gráfica:** estadísticas y relaciones de notas/etiquetas renderizadas con Canvas o SVG.

---

## 4. Requisitos no funcionales (RNF)

- **Arquitectura:** *Screaming architecture* en `src/` organizada por dominio de negocio (`src/notes`, `src/labels`, etc.), validada automáticamente por pruebas unitarias.
- **Persistencia:** PostgreSQL en Docker con migraciones SQL versionadas y consultas parametrizadas escritas a mano (sin ORM) para prevenir inyección SQL.
- **Calidad y tipado:** TypeScript estricto sin `any`, ESLint, pruebas unitarias, de integración contra `app_test` y E2E con Playwright en CI (GitHub Actions).
- **Usabilidad y accesibilidad:** HTML5 semántico y diseño responsivo verificado en móvil (375 px) y escritorio (1280 px).
- **Operación:** configuración por variables de entorno (`.env`), modo `DEBUG` y cierre ordenado ante señales `SIGINT`/`SIGTERM`.

---

## 5. Mejoras implementadas frente al sitio de referencia (Sprint 1 · H1.3)

1. **Formato Markdown ligero con vista previa en vivo y protección XSS:** supera la limitación de texto plano de Google Keep.
2. **Etiquetas jerárquicas (`padre/hijo`):** supera la taxonomía plana de Keep permitiendo filtrar subcategorías desde la etiqueta raíz.
3. **Historial de versiones restaurable por nota:** evita la sobrescritura destructiva permitiendo volver a estados previos con fecha y hora.

---

## 6. Modelo Entidad-Relación (H10.1)

El esquema relacional de **Notas y Etiquetas** en PostgreSQL consta de **6 tablas** y una relación **muchos a muchos (M:N)** entre `notes` y `labels` resuelta mediante la tabla pivote `note_labels`.

```mermaid
erDiagram
  users ||--o{ notes : "crea"
  users ||--o{ labels : "define"
  notes ||--o{ note_labels : "tiene"
  labels ||--o{ note_labels : "clasifica"
  notes ||--o{ checklist_items : "contiene"
  notes ||--o{ note_versions : "registra"

  users {
    int id PK
    text email UK "NOT NULL"
    text name "NOT NULL"
    text password_hash "NOT NULL"
    text role "CHECK (user|admin)"
    timestamptz created_at "NOT NULL"
  }

  notes {
    int id PK
    int user_id FK "NOT NULL"
    text title "NOT NULL"
    text body "NOT NULL"
    text color "DEFAULT default"
    boolean is_pinned "DEFAULT false"
    text status "CHECK (activa|archivada|papelera)"
    timestamptz created_at "NOT NULL"
    timestamptz updated_at "NOT NULL"
  }

  labels {
    int id PK
    int user_id FK "NOT NULL"
    text name "NOT NULL (soporta padre/hijo)"
    text color "DEFAULT default"
    timestamptz created_at "NOT NULL"
  }

  note_labels {
    int note_id PK,FK
    int label_id PK,FK
    timestamptz assigned_at "NOT NULL"
  }

  checklist_items {
    int id PK
    int note_id FK "NOT NULL"
    text content "NOT NULL"
    boolean is_checked "DEFAULT false"
    int position "CHECK (>= 0)"
  }

  note_versions {
    int id PK
    int note_id FK "NOT NULL"
    text title "NOT NULL"
    text body "NOT NULL"
    timestamptz created_at "NOT NULL"
  }