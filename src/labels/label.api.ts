import { request } from '../shared/http-client.ts';
import type { Label, LabelPayload } from './label.model.ts';

export const labelApi = {
  list: () => request<Label[]>('/labels'),
  create: (input: LabelPayload) =>
    request<Label>('/labels', { method: 'POST', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/labels/${id}`, { method: 'DELETE' }),
};
