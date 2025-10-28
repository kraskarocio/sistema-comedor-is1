// src/models/Promotions.ts
export type CombiningMode = 'EXCLUSIVE' | 'NORMAL' | 'STACKABLE';

export interface PromotionView {
  id: number;
  name: string;
  priority: number;
  active: boolean;
  combiningMode: CombiningMode;
  startAt: string | null;
  endAt: string | null;
  when: unknown; // JSON DSL
  action: unknown; // JSON DSL
}

export interface PromotionUpsertDTO {
  name: string;
  priority: number;
  active: boolean;
  combiningMode: CombiningMode;
  startAt?: string | null;
  endAt?: string | null;
  when: unknown;
  action: unknown;
}

export interface PromotionPatchDTO {
  name?: string;
  priority?: number;
  active?: boolean;
  combiningMode?: CombiningMode;
  startAt?: string | null;
  endAt?: string | null;
  when?: unknown;
  action?: unknown;
}
