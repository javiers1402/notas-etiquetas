import { noteApi } from './note.api.ts';
import type { Note } from './note.model.ts';

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`No existe el elemento #${id}`);
  return element as T;
}

export function startNoteView(): void {
  const form = byId<HTMLFormElement>('note-form');
  const titleInput = byId<HTMLInputElement>('note-title');
  const bodyInput = byId<HTMLTextAreaElement>('note-body');
  const formError = byId<HTMLParagraphElement>('note-error');
  const list = byId<HTMLUListElement>('note-list');
  const count = byId<HTMLSpanElement>('note-count');
  const emptyState = byId<HTMLParagraphElement>('note-empty');

  let notes: Note[] = [];

  function render(): void {
    list.replaceChildren(
      ...notes.map((note) => {
        const item = document.createElement('li');
        item.className = note.isPinned ? 'task done' : 'task';

        const pin = document.createElement('input');
        pin.type = 'checkbox';
        pin.checked = note.isPinned;
        pin.id = `note-${note.id}`;
        pin.addEventListener('change', () => void togglePin(note));

        const label = document.createElement('label');
        label.htmlFor = pin.id;
        label.textContent = note.body ? `${note.title} — ${note.body}` : note.title;

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'link';
        remove.textContent = 'Eliminar';
        remove.setAttribute('aria-label', `Eliminar ${note.title}`);
        remove.addEventListener('click', () => void removeNote(note));

        item.append(pin, label, remove);
        return item;
      }),
    );
    count.textContent = `(${notes.length})`;
    emptyState.hidden = notes.length > 0;
  }

  async function load(): Promise<void> {
    notes = await noteApi.list();
    render();
  }

  async function togglePin(note: Note): Promise<void> {
    const updated = await noteApi.update(note.id, {
      title: note.title,
      body: note.body,
      color: note.color,
      isPinned: !note.isPinned,
      status: note.status,
    });
    notes = notes.map((n) => (n.id === updated.id ? updated : n));
    render();
  }

  async function removeNote(note: Note): Promise<void> {
    await noteApi.remove(note.id);
    notes = notes.filter((n) => n.id !== note.id);
    render();
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    formError.textContent = '';
    try {
      const created = await noteApi.create({
        title: titleInput.value,
        body: bodyInput.value,
      });
      notes = [created, ...notes];
      titleInput.value = '';
      bodyInput.value = '';
      render();
    } catch (error) {
      formError.textContent = error instanceof Error ? error.message : 'No se pudo guardar';
    }
  });

  load().catch(() => {
    formError.textContent = 'No se pudo conectar con la API. ¿Está corriendo `npm run dev`?';
  });
}
