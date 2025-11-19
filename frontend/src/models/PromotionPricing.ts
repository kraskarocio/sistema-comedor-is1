// src/models/PromotionPricing.ts
import type { MarketeableKind } from '@/common/constants';

export interface AppliedPromotionDetail {
  promotionId: number;
  name: string;
  discountCents: number;
}

export interface PricingResult {
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  applied: AppliedPromotionDetail[];
}

export interface CartPricingItemDTO {
  referenceId: number;      // product/combo id
  type: MarketeableKind;    // 'PRODUCT' | 'COMBO'
  quantity: number;
}

export interface CartPricingRequestDTO {
  items: CartPricingItemDTO[];
}

