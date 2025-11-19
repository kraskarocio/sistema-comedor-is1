import type { ActionNode, WhenNode } from './promotion-dsl';

export type CombiningMode = 'EXCLUSIVE' | 'NORMAL' | 'STACKABLE';

export interface PromotionView {
  id: number;
  name: string;
  priority: number;
  active: boolean;
  combiningMode: CombiningMode;
  startAt: string | null;
  endAt: string | null;
  urlImage: string | null;
  when: WhenNode;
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
