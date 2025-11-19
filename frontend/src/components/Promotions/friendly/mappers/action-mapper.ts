import type { ActionNode, ItemSelector } from '@/models/promotion-dsl';

import type { ActionSelection, UiSelector } from '../ui/types';

export function toItemSelectorDsl(sel: UiSelector): ItemSelector {
  switch (sel.kind) {
    case 'any':
      return { op: 'any' };
    case 'inCategory':
      return {
        op: 'inCategory',
        category: sel.by === 'id' ? { id: Number(sel.id || 0) } : { name: String(sel.name || '') },
      };
    case 'productId':
      return { op: 'productId', id: Number(sel.id) };
    case 'comboId':
      return { op: 'comboId', id: Number(sel.id) };
  }
}

export function fromItemSelectorDsl(dsl: ItemSelector): UiSelector {
  switch (dsl.op) {
    case 'any':
      return { kind: 'any' };
    case 'inCategory':
      return 'id' in dsl.category
        ? { kind: 'inCategory', by: 'id', id: dsl.category.id }
        : { kind: 'inCategory', by: 'name', name: dsl.category.name ?? '' };
    case 'productId':
      return { kind: 'productId', id: dsl.id };
    case 'comboId':
      return { kind: 'comboId', id: dsl.id };
  }
}

export function toActionDsl(sel: ActionSelection): ActionNode {
  switch (sel.blockId) {
    case 'percent_off':
      return {
        op: 'percentOff',
        percent: Number(sel.value.percent || 0),
        scopeCategory: sel.value.scopeCategory ?? null,
        capCents: sel.value.capCents ?? null,
      };
    case 'fixed_off':
      return {
        op: 'fixedOff',
        amountCents: Math.max(0, Number(sel.value.amountCents || 0)),
        scopeCategory: sel.value.scopeCategory ?? null,
        capCents: sel.value.capCents ?? null,
      };
    case 'percent_off_on_items':
      return {
        op: 'percentOffOnItems',
        percent: Number(sel.value.percent || 0),
        selector: toItemSelectorDsl(sel.value.selector),
        capPerLineCents: sel.value.capPerLineCents ?? null,
        capTotalCents: sel.value.capTotalCents ?? null,
      };
    case 'fixed_off_on_items':
      return {
        op: 'fixedOffOnItems',
        offPerLineCents: Math.max(0, Number(sel.value.offPerLineCents || 0)),
        selector: toItemSelectorDsl(sel.value.selector),
        perUnit: !!sel.value.perUnit,
        capTotalCents: sel.value.capTotalCents ?? null,
      };
    case 'percent_off_cheapest_in_selector':
      return {
        op: 'percentOffCheapestInSelector',
        percent: Number(sel.value.percent || 0),
        selector: toItemSelectorDsl(sel.value.selector),
        nCheapest: Math.max(1, Number(sel.value.nCheapest || 1)),
        capPerLineCents: sel.value.capPerLineCents ?? null,
        capTotalCents: sel.value.capTotalCents ?? null,
      };
    case 'n_for_m_in_selector':
      return {
        op: 'nForMInSelector',
        n: Math.max(1, Number(sel.value.n || 1)),
        m: Math.max(1, Number(sel.value.m || 1)),
        selector: toItemSelectorDsl(sel.value.selector),
        capTotalCents: sel.value.capTotalCents ?? null,
      };
    case 'buy_x_get_y':
      return {
        op: 'buyXGetY',
        x: Math.max(1, Number(sel.value.x || 1)),
        y: Math.max(1, Number(sel.value.y || 1)),
        qualifier: toItemSelectorDsl(sel.value.qualifier),
        reward: toItemSelectorDsl(sel.value.reward),
        capTotalCents: sel.value.capTotalCents ?? null,
      };
  }
}

export function fromActionDsl(node: ActionNode): ActionSelection {
  switch (node.op) {
    case 'percentOff':
      return {
        blockId: 'percent_off',
        value: { percent: node.percent, scopeCategory: node.scopeCategory ?? null, capCents: node.capCents ?? null },
      };
    case 'fixedOff':
      return {
        blockId: 'fixed_off',
        value: {
          amountCents: node.amountCents,
          scopeCategory: node.scopeCategory ?? null,
          capCents: node.capCents ?? null,
        },
      };
    case 'percentOffOnItems':
      return {
        blockId: 'percent_off_on_items',
        value: {
          percent: node.percent,
          selector: fromItemSelectorDsl(node.selector),
          capPerLineCents: node.capPerLineCents ?? null,
          capTotalCents: node.capTotalCents ?? null,
        },
      };
    case 'fixedOffOnItems':
      return {
        blockId: 'fixed_off_on_items',
        value: {
          offPerLineCents: node.offPerLineCents,
          selector: fromItemSelectorDsl(node.selector),
          perUnit: !!node.perUnit,
          capTotalCents: node.capTotalCents ?? null,
        },
      };
    case 'percentOffCheapestInSelector':
      return {
        blockId: 'percent_off_cheapest_in_selector',
        value: {
          percent: node.percent,
          selector: fromItemSelectorDsl(node.selector),
          nCheapest: node.nCheapest,
          capPerLineCents: node.capPerLineCents ?? null,
          capTotalCents: node.capTotalCents ?? null,
        },
      };
    case 'nForMInSelector':
      return {
        blockId: 'n_for_m_in_selector',
        value: {
          n: node.n,
          m: node.m,
          selector: fromItemSelectorDsl(node.selector),
          capTotalCents: node.capTotalCents ?? null,
        },
      };
    case 'buyXGetY':
      return {
        blockId: 'buy_x_get_y',
        value: {
          x: node.x,
          y: node.y,
          qualifier: fromItemSelectorDsl(node.qualifier),
          reward: fromItemSelectorDsl(node.reward),
          capTotalCents: node.capTotalCents ?? null,
        },
      };
  }
}
