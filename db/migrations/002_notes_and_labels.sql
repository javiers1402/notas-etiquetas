-- Migración 002 · Esquema relacional de Notas y Etiquetas (H10.2)

CREATE TABLE users (
  id             integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email          text        NOT NULL UNIQUE CHECK (char_length(email) BETWEEN 3 AND 255),
  name           text        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  password_hash  text        NOT NULL CHECK (char_length(password_hash) >= 1),
  role           text        NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE notes (
  id          integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     integer     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       text        NOT NULL CHECK (char_length(title) BETWEEN 1 AND 160),
  body        text        NOT NULL DEFAULT '',
  color       text        NOT NULL DEFAULT 'default'
                          CHECK (color IN ('default', 'menta', 'cielo', 'arena', 'lavanda', 'coral')),
  is_pinned   boolean     NOT NULL DEFAULT false,
  status      text        NOT NULL DEFAULT 'activa'
                          CHECK (status IN ('activa', 'archivada', 'papelera')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE labels (
  id          integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     integer     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        text        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  color       text        NOT NULL DEFAULT 'default',
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, name)
);

CREATE TABLE note_labels (
  note_id      integer     NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  label_id     integer     NOT NULL REFERENCES labels(id) ON DELETE CASCADE,
  assigned_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (note_id, label_id)
);

CREATE TABLE checklist_items (
  id          integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  note_id     integer     NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  content     text        NOT NULL CHECK (char_length(content) BETWEEN 1 AND 240),
  is_checked  boolean     NOT NULL DEFAULT false,
  position    integer     NOT NULL DEFAULT 0 CHECK (position >= 0)
);

CREATE TABLE note_versions (
  id          integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  note_id     integer     NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  title       text        NOT NULL CHECK (char_length(title) BETWEEN 1 AND 160),
  body        text        NOT NULL DEFAULT '',
  created_at  timestamptz NOT NULL DEFAULT now()
);