import { describe, expect, it } from 'vitest';
import { LabelInput } from '../../src/labels/label.model.ts';
import { NoteInput } from '../../src/notes/note.model.ts';

describe('Modelos compartidos (Zod + TypeScript estricto)', () => {
  it('NoteInput aplica valores por defecto y recorta espacios del título', () => {
    const parsed = NoteInput.parse({ title: '  Apuntes de PostgreSQL  ' });
    expect(parsed).toEqual({
      title: 'Apuntes de PostgreSQL',
      body: '',
      color: 'default',
      isPinned: false,
      status: 'activa',
    });
  });

  it('NoteInput rechaza título vacío o color/estado inválidos', () => {
    expect(() => NoteInput.parse({ title: '   ' })).toThrow('El título es obligatorio');
    expect(() => NoteInput.parse({ title: 'Ok', color: 'rojo' })).toThrow();
    expect(() => NoteInput.parse({ title: 'Ok', status: 'borrada' })).toThrow();
  });

  it('LabelInput valida etiquetas jerárquicas y rechaza nombres vacíos', () => {
    const parsed = LabelInput.parse({ name: ' universidad/lenguaje-3 ' });
    expect(parsed).toEqual({ name: 'universidad/lenguaje-3', color: 'default' });
    expect(() => LabelInput.parse({ name: '' })).toThrow('El nombre de la etiqueta es obligatorio');
  });
});
