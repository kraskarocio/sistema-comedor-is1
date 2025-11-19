import { useMutation } from '@tanstack/react-query';

import { BASE_API_URL } from '@/config/app-query-client';
import type { CartPricingRequestDTO, PricingResult } from '@/models/PromotionPricing';
import { HttpError, useAuthedFetch } from '@/services/useAuthedFetch';

const join = (base: string, path: string) => `${(base ?? '/api').replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

const BASE = join(BASE_API_URL ?? '/api', '/promotions');

const isHttpError = (e: unknown): e is HttpError => typeof (e as HttpError)?.status === 'number';

export function useCartPricingMutation() {
  const { doFetchJSON } = useAuthedFetch();

  return useMutation({
    mutationFn: (request: CartPricingRequestDTO) =>
      doFetchJSON<PricingResult>(`${BASE}/price-cart`, {
        method: 'POST',
        body: JSON.stringify(request),
      }),
    // retry only server errors, limited times
    retry: (count, err: unknown) => isHttpError(err) && err.status >= 500 && count < 2,
  });
}
