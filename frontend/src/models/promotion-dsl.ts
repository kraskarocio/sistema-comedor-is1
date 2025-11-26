// ---------------- CategoryKey (by id OR name) ----------------
export type CategoryKey = { id: number } | { name: string };

// ---------------- Predicates (leaf nodes) --------------------
export type Ge = {
  op: 'ge';
  path: 'cart.subtotal';
  /** cents (backend stores as double; send number) */
  value: number;
};

export type Contains = {
  op: 'contains';
  path: 'cart.categories';
  /** category id or name, as string (backend resolves both) */
  value: string;
};

export type SegmentIn = {
  op: 'segmentIn';
  segments: string[];
};

export type DateBetween = {
  op: 'dateBetween';
  /** yyyy-MM-dd */
  startIso: string;
  /** yyyy-MM-dd */
  endIso: string;
};
// timeOfDayBetween (HH:mm)
export type TimeOfDayBetween = {
  op: 'timeOfDayBetween';
  /** HH:mm (24h) */
  startHHmm: string;
  /** HH:mm (24h) */
  endHHmm: string;
};

export type ItemInCategory = {
  op: 'itemInCategory';
  category: CategoryKey;
};

export type ItemCountInCategoryAtLeast = {
  op: 'itemCountInCategoryAtLeast';
  category: CategoryKey;
  minLines: number; // >= 0
};

export type ItemUnitsInCategoryAtLeast = {
  op: 'itemUnitsInCategoryAtLeast';
  category: CategoryKey;
  minUnits: number; // >= 0
};

export type DayOfWeekIn = {
  op: 'dayOfWeekIn';
  /** 1..7 (Mon..Sun) */
  days1to7: number[];
};

export type PredicateNode =
  | Ge
  | Contains
  | SegmentIn
  | DateBetween
  | TimeOfDayBetween
  | ItemInCategory
  | ItemCountInCategoryAtLeast
  | ItemUnitsInCategoryAtLeast
  | DayOfWeekIn;

//  Boolean combinators (recursive)
export type And = { op: 'and'; args: WhenNode[] };
export type Or = { op: 'or'; args: WhenNode[] };
export type Not = { op: 'not'; arg: WhenNode };

export type WhenNode = PredicateNode | And | Or | Not;

export type Expr = WhenNode;

// ---------------- ItemSelector (used by Actions) --------------
export type ItemSelectorAny = { op: 'any' };

export type ItemSelectorInCategory = {
  op: 'inCategory';
  category: CategoryKey;
};

export type ItemSelectorProductId = {
  op: 'productId';
  id: number; // positive
};

export type ItemSelectorComboId = {
  op: 'comboId';
  id: number; // positive
};

export type ItemSelector = ItemSelectorAny | ItemSelectorInCategory | ItemSelectorProductId | ItemSelectorComboId;

// ---------------- Actions -------------------------------------
export type PercentOff = {
  op: 'percentOff';
  percent: number; // 0..100
  /** null = whole cart; otherwise category id or name as string */
  scopeCategory: string | null;
  capCents: number | null;
};

export type FixedOff = {
  op: 'fixedOff';
  amountCents: number; // >= 0
  /** null = whole cart; otherwise category id or name as string */
  scopeCategory: string | null;
  capCents: number | null;
};

export type PercentOffOnItems = {
  op: 'percentOffOnItems';
  percent: number; // 0..100
  selector: ItemSelector;
  capPerLineCents: number | null;
  capTotalCents: number | null;
};

export type FixedOffOnItems = {
  op: 'fixedOffOnItems';
  offPerLineCents: number; // >= 0
  selector: ItemSelector;
  /** true: apply per unit; false: per line */
  perUnit: boolean;
  capTotalCents: number | null;
};

export type PercentOffCheapestInSelector = {
  op: 'percentOffCheapestInSelector';
  percent: number; // 0..100
  selector: ItemSelector;
  nCheapest: number; // > 0
  capPerLineCents: number | null;
  capTotalCents: number | null;
};
export type NForMInSelector = {
  op: 'nForMInSelector';
  n: number; // > 0
  m: number; // > 0
  selector: ItemSelector;
  capTotalCents: number | null;
};

export type BuyXGetY = {
  op: 'buyXGetY';
  x: number; // > 0
  y: number; // > 0
  qualifier: ItemSelector;
  reward: ItemSelector;
  capTotalCents: number | null;
};

export type ActionNode =
  | PercentOff
  | FixedOff
  | PercentOffOnItems
  | FixedOffOnItems
  | PercentOffCheapestInSelector
  | NForMInSelector
  | BuyXGetY;
