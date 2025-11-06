import type { ActionNode, WhenNode } from './promotion-dsl';

export type CombiningMode = 'EXCLUSIVE' | 'NORMAL' | 'STACKABLE';

export interface PromotionView {
  id: number;
  name: string;
  priority: number;
  active: boolean;
  combiningMode: CombiningMode;
  /** ISO8601 or null */
  startAt: string | null;
  /** ISO8601 or null */
  endAt: string | null;
  /** optional remote image; backend allows http/https URL */
  urlImage: string | null;
  /** TYPED (polymorphic) expression */
  when: WhenNode;
  /** TYPED (polymorphic) action */
  action: ActionNode;
}

export interface PromotionUpsertDTO {
  name: string;
  priority: number;
  active: boolean;
  combiningMode: CombiningMode;
  startAt?: string | null;
  endAt?: string | null;
  urlImage?: string | null;
  when: WhenNode;
  action: ActionNode;
}

export interface PromotionPatchDTO {
  name?: string;
  priority?: number;
  active?: boolean;
  combiningMode?: CombiningMode;
  startAt?: string | null;
  endAt?: string | null;
  urlImage?: string | null;
  when?: WhenNode;
  action?: ActionNode;
}
