export interface ComboDTO {
  id: number;
  name: string;
  description: string;
  urlImage?: string;
  price: number;
  products: { productId: number; quantity: number }[];
  maxStockPossible: number;
}

export const isComboDTO = (x: unknown): x is ComboDTO =>
  !!x && Array.isArray((x as any).products);
