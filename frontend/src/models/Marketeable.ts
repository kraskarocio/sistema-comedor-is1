import { MarketeableKind } from '@/common/constants';

import { CategoryDTO } from './CategoryDTO';
import { Combo } from './Combo';
import { Product } from './Product';
import { isProduct } from './ProductDTO';

export interface Relation {
  id: number;
  name: string;
  quantity: number;
}

export interface Marketeable {
  id: number;
  name: string;
  description: string;
  price: number;
  urlImage?: string;
  composedBy: Relation[];
  stock: number;
  kind: MarketeableKind;
  categories: CategoryDTO[];
}

export type MarketeableFilters = {
  q?: string; // filtrar por nombre
  page?: number;
  pageSize?: number;
  sort?: 'name' | '-name' | 'price' | '-price';
  onPageChange?: (nextPage: number) => void;
  categoryId?: number;
};

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export function toMarketeable(raw: Product | Combo): Marketeable {
  if (isProduct(raw)) {
    return {
      id: raw.id,
      name: raw.name,
      description: raw.description,
      price: raw.price,
      urlImage: raw.urlImage,
      composedBy: raw.ingredients.map((r) => ({
        id: r.ingredientId,
        name: r.ingredientName,
        quantity: r.quantity,
      })),
      stock: raw.maxStockPossible,
      kind: 'PRODUCT',
      categories: raw.categories.map((c) => ({
        id: c.id,
        name: c.name,
      })),
    };
  }

  return {
    id: raw.id,
    name: raw.name,
    description: raw.description,
    price: raw.price,
    urlImage: raw.urlImage,
    composedBy: raw.products.map((r) => ({
      id: r.productId,
      name: r.productName,
      quantity: r.quantity,
    })),
    stock: raw.maxStockPossible,
    kind: 'COMBO',
    categories: raw.categories.map((c) => ({
      id: c.id,
      name: c.name,
    })),
  };
}

export function mapPaged<T, U>(pr: PagedResult<T>, f: (x: T) => U): PagedResult<U> {
  return {
    ...pr,
    items: pr.items.map(f),
  };
}
