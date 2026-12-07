import { request } from '../shared/http-client.ts';
import type { Note, NotePayload } from './note.model.ts';

export const noteApi = {
  list: () => request<Note[]>('/notes'),
  create: (input: NotePayload) =>
    request<Note>('/notes', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: NotePayload) =>
    request<Note>(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/notes/${id}`, { method: 'DELETE' }),
};
