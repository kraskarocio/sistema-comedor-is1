type ProductsOfCombo = {
	productId: number;
	productName: string;
	quantity: number;
}
export interface ComboDTO {
  id: number;
  name: string;
  description: string;
  urlImage?: string;
  price: number;
  products: ProductsOfCombo[];
  maxStockPossible: number;
}

export const isComboDTO = (x: unknown): x is ComboDTO =>
  typeof x === 'object' && x !== null && 'products' in x && Array.isArray((x as object & { products?: unknown }).products);
