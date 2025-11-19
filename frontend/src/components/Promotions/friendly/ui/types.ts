export type UiSelector =
  | { kind: 'any' }
  | { kind: 'inCategory'; by: 'id' | 'name'; id?: number; name?: string }
  | { kind: 'productId'; id: number }
  | { kind: 'comboId'; id: number };

export type ActionSelection =
  | { blockId: 'percent_off'; value: { percent: number; scopeCategory: string | null; capCents: number | null } }
  | { blockId: 'fixed_off'; value: { amountCents: number; scopeCategory: string | null; capCents: number | null } }
  | {
      blockId: 'percent_off_on_items';
      value: { percent: number; selector: UiSelector; capPerLineCents: number | null; capTotalCents: number | null };
    }
  | {
      blockId: 'fixed_off_on_items';
      value: { offPerLineCents: number; selector: UiSelector; perUnit: boolean; capTotalCents: number | null };
    }
  | {
      blockId: 'percent_off_cheapest_in_selector';
      value: {
        percent: number;
        selector: UiSelector;
        nCheapest: number;
        capPerLineCents: number | null;
        capTotalCents: number | null;
      };
    }
  | {
      blockId: 'n_for_m_in_selector';
      value: { n: number; m: number; selector: UiSelector; capTotalCents: number | null };
    }
  | {
      blockId: 'buy_x_get_y';
      value: {
        x: number;
        y: number;
        qualifier: UiSelector;
        reward: UiSelector;
        capTotalCents: number | null;
      };
    };
