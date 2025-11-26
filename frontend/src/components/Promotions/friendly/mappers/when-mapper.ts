import type { WhenNode } from '@/models/promotion-dsl';

import { ensureGroup, newGroup, newLeaf, newNot } from '../blocks/ui-tree';
import type { UiGroupAndOr, UiNode } from '../blocks/ui-tree';
import { defaultWhenUiRoot } from '../ui/defaults';

export function fromWhenDslSafe(when?: WhenNode | null): UiGroupAndOr {
  if (!when) return defaultWhenUiRoot();
  try {
    return ensureGroup(fromWhenDsl(when));
  } catch {
    return defaultWhenUiRoot();
  }
}

export function fromWhenDsl(when: WhenNode): UiNode {
  switch (when.op) {
    case 'and':
      return newGroup('and', when.args.map(fromWhenDsl));
    case 'or':
      return newGroup('or', when.args.map(fromWhenDsl));
    case 'not':
      return newNot(fromWhenDsl(when.arg));
    case 'ge':
      return newLeaf('subtotal_ge', { amount: when.value });
    case 'contains':
      return newLeaf('categories_contains', { category: when.value });
    case 'segmentIn':
      return newLeaf('segment_in', { segmentsCsv: (when.segments ?? []).join(', ') });
    case 'dateBetween':
      return newLeaf('date_between', { startIso: when.startIso, endIso: when.endIso });
    case 'timeOfDayBetween':
      return newLeaf('time_of_day_between', {
        startHHmm: when.startHHmm,
        endHHmm: when.endHHmm,
      });
    case 'itemInCategory':
      return newLeaf(
        'item_in_category',
        'id' in when.category ? { by: 'id', id: when.category.id } : { by: 'name', name: when.category.name ?? '' },
      );
    case 'itemCountInCategoryAtLeast':
      return newLeaf(
        'item_count_in_category_at_least',
        'id' in when.category
          ? { by: 'id', id: when.category.id, minLines: when.minLines }
          : { by: 'name', name: when.category.name ?? '', minLines: when.minLines },
      );
    case 'itemUnitsInCategoryAtLeast':
      return newLeaf(
        'item_units_in_category_at_least',
        'id' in when.category
          ? { by: 'id', id: when.category.id, minUnits: when.minUnits }
          : { by: 'name', name: when.category.name ?? '', minUnits: when.minUnits },
      );
    case 'dayOfWeekIn':
      return newLeaf('day_of_week_in', { days1to7: when.days1to7 });
    default:
      return defaultWhenUiRoot();
  }
}
