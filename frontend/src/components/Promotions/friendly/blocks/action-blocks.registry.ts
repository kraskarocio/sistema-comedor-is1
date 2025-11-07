import type { ActionBlock } from '../ui/blocks/action-blocks';
import {
  BuyXGetYUI,
  FixedOffOnItemsUI,
  FixedOffUI,
  NForMInSelectorUI,
  PercentOffCheapestUI,
  PercentOffOnItemsUI,
  PercentOffUI,
} from '../ui/blocks/action-blocks';
import type { ActionSelection } from '../ui/types';

export const ACTION_BLOCKS_MAP = {
  percent_off: {
    id: 'percent_off',
    label: 'Percent off (cart/category)',
    defaultValue: () => ({ percent: 10, scopeCategory: null, capCents: null }),
    Component: PercentOffUI,
  },
  fixed_off: {
    id: 'fixed_off',
    label: 'Fixed off (cart/category)',
    defaultValue: () => ({ amountCents: 100, scopeCategory: null, capCents: null }),
    Component: FixedOffUI,
  },
  percent_off_on_items: {
    id: 'percent_off_on_items',
    label: 'Percent off on items',
    defaultValue: () => ({
      percent: 10,
      selector: { kind: 'any' as const },
      capPerLineCents: null,
      capTotalCents: null,
    }),
    Component: PercentOffOnItemsUI,
  },
  fixed_off_on_items: {
    id: 'fixed_off_on_items',
    label: 'Fixed off on items',
    defaultValue: () => ({
      offPerLineCents: 100,
      selector: { kind: 'any' as const },
      perUnit: false,
      capTotalCents: null,
    }),
    Component: FixedOffOnItemsUI,
  },
  percent_off_cheapest_in_selector: {
    id: 'percent_off_cheapest_in_selector',
    label: 'Percent off cheapest in selector',
    defaultValue: () => ({
      percent: 50,
      selector: { kind: 'any' as const },
      nCheapest: 1,
      capPerLineCents: null,
      capTotalCents: null,
    }),
    Component: PercentOffCheapestUI,
  },
  n_for_m_in_selector: {
    id: 'n_for_m_in_selector',
    label: 'N for M in selector',
    defaultValue: () => ({
      n: 2,
      m: 1,
      selector: { kind: 'any' as const },
      capTotalCents: null,
    }),
    Component: NForMInSelectorUI,
  },
  buy_x_get_y: {
    id: 'buy_x_get_y',
    label: 'Buy X get Y',
    defaultValue: () => ({
      x: 1,
      y: 1,
      qualifier: { kind: 'any' as const },
      reward: { kind: 'any' as const },
      capTotalCents: null,
    }),
    Component: BuyXGetYUI,
  },
} as const satisfies { [K in ActionSelection['blockId']]: ActionBlock<K> };

export const ACTION_BLOCKS = Object.values(ACTION_BLOCKS_MAP);
