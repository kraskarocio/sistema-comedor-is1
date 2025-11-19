import { newGroup, newLeaf } from '../blocks/ui-tree';
import type { UiGroupAndOr } from '../blocks/ui-tree';
import { makeDefaultSelection } from '../ui/factories';
import type { ActionSelection } from '../ui/types';

/** Default WHEN tree used for a brand-new promotion */
export const defaultWhenUiRoot = (): UiGroupAndOr => newGroup('and', [newLeaf('subtotal_ge', { amount: 1000 })]);

/** Default ACTION selection for a brand-new promotion */
export const defaultActionSelection = (): ActionSelection => makeDefaultSelection('percent_off');
