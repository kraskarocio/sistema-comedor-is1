import type { PromotionUpsertDTO, PromotionView } from '@/models/Promotion';
import type { HttpError } from '@/services/useAuthedFetch';

export const errorToString = (err: unknown) =>
  (err as HttpError)?.body ?? (err as Error)?.message ?? 'Unexpected error';

export const viewToUpsert = (p: PromotionView): PromotionUpsertDTO => ({
  name: p.name,
  priority: p.priority,
  active: p.active,
  combiningMode: p.combiningMode,
  urlImage: p.urlImage ?? '',
  startAt: p.startAt ?? '',
  endAt: p.endAt ?? '',
  when: p.when,
  action: p.action,
});
