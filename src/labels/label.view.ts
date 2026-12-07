import { labelApi } from './label.api.ts';
import type { Label } from './label.model.ts';

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`No existe el elemento #${id}`);
  return element as T;
}

export function startLabelView(): void {
  const form = byId<HTMLFormElement>('label-form');
  const nameInput = byId<HTMLInputElement>('label-name');
  const formError = byId<HTMLParagraphElement>('label-error');
  const list = byId<HTMLUListElement>('label-list');
  const count = byId<HTMLSpanElement>('label-count');
  const emptyState = byId<HTMLParagraphElement>('label-empty');

  let labels: Label[] = [];

  function render(): void {
    list.replaceChildren(
      ...labels.map((labelItem) => {
        const item = document.createElement('li');
        item.className = 'task';

        const text = document.createElement('span');
        text.textContent = `#${labelItem.name}`;

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'link';
        remove.textContent = 'Eliminar';
        remove.setAttribute('aria-label', `Eliminar etiqueta ${labelItem.name}`);
        remove.addEventListener('click', () => void removeLabel(labelItem));

        item.append(text, remove);
        return item;
      }),
    );
    count.textContent = `(${labels.length})`;
    emptyState.hidden = labels.length > 0;
  }

  async function load(): Promise<void> {
    labels = await labelApi.list();
    render();
  }

  async function removeLabel(labelItem: Label): Promise<void> {
    await labelApi.remove(labelItem.id);
    labels = labels.filter((l) => l.id !== labelItem.id);
    render();
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    formError.textContent = '';
    try {
      const created = await labelApi.create({ name: nameInput.value });
      labels = [...labels, created].sort((a, b) => a.name.localeCompare(b.name));
      nameInput.value = '';
      render();
    } catch (error) {
      formError.textContent = error instanceof Error ? error.message : 'No se pudo guardar';
    }
  });

  load().catch(() => {
    formError.textContent = 'No se pudo conectar con la API.';
  });
}
