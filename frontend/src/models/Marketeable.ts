import { ProductDTO, isProductDTO } from './ProductDTO';
import type { ComboDTO } from './ComboDTO';
export type MarketeableKind = 'product' | 'combo';

export interface Relation {
  id: number;
	/*name: string;*/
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
}

export type MarketeableFilters = {
  q?: string; // filtrar por nombre
  page?: number;
  pageSize?: number;
  sort?: 'name' | '-name' | 'price' | '-price';
  onPageChange?: (nextPage: number) => void; // UI callback
};

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export function toMarketeable(raw: ProductDTO | ComboDTO): Marketeable {
  if (isProductDTO(raw)) {
    return {
      id: raw.id,
      name: raw.name,
      description: raw.description,
      price: raw.price,
      urlImage: raw.urlImage,
      composedBy: raw.ingredients.map(r => ({
        id: r.ingredientId,
				/*name: r.ingredientName,*/
        quantity: r.quantity,
      })),
      stock: raw.maxStockPossible,
      kind: 'product',
    };
  }
  // combo
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description,
    price: raw.price,
    urlImage: raw.urlImage,
    composedBy: raw.products.map(r => ({
      id: r.productId,
			/*name: r.productName,*/
      quantity: r.quantity,
    })),
    stock: raw.maxStockPossible,
    kind: 'combo',
  };
}

export function mapPaged<T, U>(pr: PagedResult<T>, f: (x: T) => U): PagedResult<U> {
  return {
    ...pr,
    items: pr.items.map(f),
  };
}
